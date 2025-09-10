'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const Settings = require('../models/Settings');
const { authRequired, requireRoles } = require('../middleware/auth');

async function computeTotals(items) {
	let subtotal = 0;
	for (const it of items) subtotal += it.price * it.quantity;
	
	// Get global settings
	const settings = await Settings.getSingleton();
	const deliveryFee = settings.deliveryFee || 50;
	const serviceFee = Math.round((subtotal * (settings.serviceFeePercent || 0)) / 100);
	
	return { 
		subtotal, 
		deliveryFee, 
		serviceFee,
		total: subtotal + deliveryFee + serviceFee 
	};
}

router.post(
	'/',
	authRequired(),
	requireRoles(['customer', 'admin']),
	[
		body('restaurant').isMongoId(),
		body('items').isArray({ min: 1 }),
		body('items.*.dish').isMongoId(),
		body('items.*.name').isString(),
		body('items.*.price').isFloat({ gt: 0 }),
		body('items.*.quantity').isInt({ min: 1 }),
		body('deliveryAddress').isString().isLength({ min: 5 }),
		body('paymentMethod').isIn(['cod', 'card']),
	],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const restaurant = await Restaurant.findById(req.body.restaurant);
		if (!restaurant || !restaurant.isApproved) return res.status(400).json({ message: 'Invalid restaurant' });
		const dishes = await Dish.find({ _id: { $in: req.body.items.map((i) => i.dish) }, isAvailable: true });
		const itemMap = new Map(dishes.map((d) => [d._id.toString(), d]));
		const items = req.body.items.map((i) => {
			const d = itemMap.get(i.dish);
			return { dish: i.dish, name: d.name, price: d.price, quantity: i.quantity };
		});
		const totals = await computeTotals(items);
		const created = await Order.create({
			customer: req.user.id,
			restaurant: restaurant._id,
			items,
			deliveryAddress: req.body.deliveryAddress,
			paymentMethod: req.body.paymentMethod,
			...totals,
		});
		req.app.get('io').to(`restaurant_${restaurant._id}`).emit('order:new', created);
		res.status(201).json(created);
	}
);

router.get('/', authRequired(), async (req, res) => {
	const role = req.user.role;
	const filter = {};
	if (role === 'customer') filter.customer = req.user.id;
	if (role === 'rider') filter.rider = req.user.id;
	const orders = await Order.find(filter)
		.sort('-createdAt')
		.populate('restaurant', 'name')
		.populate('rider', 'name')
		.populate('customer', 'name');
	res.json(orders);
});

// Owner/Admin view by restaurant
router.get('/restaurant/:id', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const orders = await Order.find({ restaurant: req.params.id }).sort('-createdAt');
	res.json(orders);
});

// Owner accepts/rejects; transitions and timestamps
const validTransitions = new Map([
	['placed', ['accepted', 'rejected']],
	['accepted', ['preparing', 'cancelled']],
	['preparing', ['ready']],
	['ready', ['on_the_way']],
	['on_the_way', ['delivered']],
]);

router.patch('/:id/status', authRequired(), async (req, res) => {
	const { status } = req.body;
	const order = await Order.findById(req.params.id);
	if (!order) return res.status(404).json({ message: 'Not found' });
	const role = req.user.role;
	const nextAllowed = validTransitions.get(order.status) || [];
	if (!nextAllowed.includes(status)) return res.status(400).json({ message: 'Invalid transition' });
	// Role constraints
	if (['accepted', 'rejected', 'preparing', 'ready'].includes(status) && !['owner', 'admin'].includes(role))
		return res.status(403).json({ message: 'Forbidden' });
	if (['on_the_way', 'delivered'].includes(status) && !['rider', 'admin'].includes(role))
		return res.status(403).json({ message: 'Forbidden' });
	order.status = status;
	const now = new Date();
	switch (status) {
		case 'accepted': order.statusTimestamps.acceptedAt = now; break;
		case 'rejected': order.statusTimestamps.rejectedAt = now; break;
		case 'preparing': order.statusTimestamps.preparingAt = now; break;
		case 'ready': order.statusTimestamps.readyAt = now; break;
		case 'on_the_way': order.statusTimestamps.onTheWayAt = now; break;
		case 'delivered': order.statusTimestamps.deliveredAt = now; break;
		case 'cancelled': order.statusTimestamps.cancelledAt = now; break;
		default: break;
	}
	await order.save();
	req.app.get('io').to(`order_${order._id}`).emit('order:update', order);
	res.json(order);
});

// Update order status (for riders) - simplified
router.patch('/:id/update-status', 
	authRequired(), 
	requireRoles(['rider', 'admin']),
	async (req, res) => {
		try {
			console.log('Status update request:', req.body, req.params);
			console.log('User role:', req.user?.role);
			console.log('User ID:', req.user?.id);
			
			const { status } = req.body;
			if (!status) {
				return res.status(400).json({ message: 'Status is required' });
			}
			
			const order = await Order.findById(req.params.id);
			if (!order) {
				return res.status(404).json({ message: 'Order not found' });
			}
			
			// If no rider assigned, assign current user as rider
			if (!order.rider) {
				order.rider = req.user.id;
			} else if (order.rider.toString() !== req.user.id) {
				return res.status(403).json({ message: 'Not your order' });
			}
			
			order.status = status;
			if (status === 'picked_up') {
				order.statusTimestamps.pickedUpAt = new Date();
			} else if (status === 'delivered') {
				order.statusTimestamps.deliveredAt = new Date();
			}
			await order.save();
			
			req.app.get('io').to(`order_${order._id}`).emit('order:update', order);
			res.json({ success: true, order });
		} catch (error) {
			console.error('Status update error:', error);
			res.status(500).json({ message: 'Internal server error', error: error.message });
		}
	}
);

// Test endpoint
router.get('/test', (req, res) => {
	res.json({ message: 'Orders API is working', timestamp: new Date() });
});

// Debug endpoint for authentication
router.get('/debug-auth', authRequired(), (req, res) => {
	res.json({ 
		message: 'Auth working', 
		user: req.user,
		timestamp: new Date() 
	});
});

module.exports = router;





