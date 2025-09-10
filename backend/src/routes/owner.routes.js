'use strict';

const router = require('express').Router();
const { authRequired, requireRoles } = require('../middleware/auth');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');

router.use(authRequired(), requireRoles(['owner', 'admin']));

// All orders across owner's restaurants
router.get('/orders', async (req, res) => {
	let restaurantIds = [];
	if (req.user.role === 'owner') {
		const restaurants = await Restaurant.find({ owner: req.user.id }).select('_id');
		restaurantIds = restaurants.map((r) => r._id);
	} // admin sees all if no filter provided
	const filter = req.user.role === 'owner' ? { restaurant: { $in: restaurantIds } } : {};
	const orders = await Order.find(filter)
		.sort('-createdAt')
		.populate('restaurant', 'name')
		.populate('customer', 'name')
		.populate('rider', 'name');
	res.json(orders);
});

module.exports = router;








