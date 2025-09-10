'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const User = require('../models/User');
const { authRequired, requireRoles } = require('../middleware/auth');

// Rider: list available delivery requests (ready orders without rider)
router.get('/requests', authRequired(), requireRoles(['rider', 'admin']), async (req, res) => {
	const orders = await Order.find({ status: 'ready', rider: { $exists: false } }).sort('createdAt');
	res.json(orders);
});

// Rider accepts delivery
router.post('/accept/:id', authRequired(), requireRoles(['rider', 'admin']), async (req, res) => {
	const order = await Order.findById(req.params.id);
	if (!order) return res.status(404).json({ message: 'Not found' });
	if (order.rider) return res.status(400).json({ message: 'Already assigned' });
	order.rider = req.user.id;
	order.status = 'on_the_way';
	order.statusTimestamps.onTheWayAt = new Date();
	await order.save();
	req.app.get('io').to(`order_${order._id}`).emit('order:update', order);
	res.json(order);
});

// Rider update live location (just broadcast)
router.post(
	'/location',
	authRequired(),
	requireRoles(['rider', 'admin']),
	[body('orderId').isMongoId(), body('lat').isFloat(), body('lng').isFloat()],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		req.app.get('io').to(`order_${req.body.orderId}`).emit('rider:location', {
			orderId: req.body.orderId,
			lat: req.body.lat,
			lng: req.body.lng,
		});
		res.json({ success: true });
	}
);

// Rider: get my assigned orders
router.get('/my-orders', authRequired(), requireRoles(['rider', 'admin']), async (req, res) => {
	const orders = await Order.find({ rider: req.user.id })
		.populate('customer', 'name phone')
		.populate('restaurant', 'name address')
		.sort('-createdAt');
	res.json(orders);
});

// Rider: update order status (picked up, delivered, etc.)
router.patch('/orders/:id/status', 
	authRequired(), 
	requireRoles(['rider', 'admin']),
	[body('status').isIn(['picked_up', 'on_the_way', 'delivered'])],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		
		const order = await Order.findById(req.params.id);
		if (!order) return res.status(404).json({ message: 'Order not found' });
		if (order.rider.toString() !== req.user.id) return res.status(403).json({ message: 'Not your order' });
		
		order.status = req.body.status;
		if (req.body.status === 'delivered') {
			order.statusTimestamps.deliveredAt = new Date();
		}
		await order.save();
		
		req.app.get('io').to(`order_${order._id}`).emit('order:update', order);
		res.json(order);
	}
);

module.exports = router;





