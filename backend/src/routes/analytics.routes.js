'use strict';

const router = require('express').Router();
const { authRequired, requireRoles } = require('../middleware/auth');
const Settings = require('../models/Settings');
const Order = require('../models/Order');

router.use(authRequired());

router.get('/summary', requireRoles(['admin', 'owner']), async (req, res) => {
	const match = { status: { $in: ['accepted', 'preparing', 'ready', 'on_the_way', 'picked_up', 'delivered'] } }; // Only count accepted orders
	if (req.user.role === 'owner') match.restaurant = { $exists: true }; // optionally filter by owner restaurants
	const now = new Date();
	const dayAgo = new Date(now.getTime() - 24 * 3600 * 1000);
	const weekAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
	const monthAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
	const [daily, weekly, monthly] = await Promise.all([
		Order.aggregate([{ $match: { ...match, createdAt: { $gte: dayAgo } } }, { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } }]),
		Order.aggregate([{ $match: { ...match, createdAt: { $gte: weekAgo } } }, { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } }]),
		Order.aggregate([{ $match: { ...match, createdAt: { $gte: monthAgo } } }, { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } }]),
	]);
	res.json({
		daily: daily[0] || { count: 0, revenue: 0 },
		weekly: weekly[0] || { count: 0, revenue: 0 },
		monthly: monthly[0] || { count: 0, revenue: 0 },
	});
});

module.exports = router;

// Public settings endpoint (for cart calculations)
router.get('/settings', async (req, res) => {
	const s = await Settings.getSingleton();
	res.json({ deliveryFee: s.deliveryFee, serviceFeePercent: s.serviceFeePercent });
});

// Admin settings endpoints
router.get('/admin/settings', requireRoles(['admin']), async (req, res) => {
	const s = await Settings.getSingleton();
	res.json({ deliveryFee: s.deliveryFee, serviceFeePercent: s.serviceFeePercent });
});

router.patch('/admin/settings', requireRoles(['admin']), async (req, res) => {
	const s = await Settings.getSingleton();
	if (typeof req.body.deliveryFee === 'number') s.deliveryFee = req.body.deliveryFee;
	if (typeof req.body.serviceFeePercent === 'number') s.serviceFeePercent = req.body.serviceFeePercent;
	await s.save();
	res.json({ deliveryFee: s.deliveryFee, serviceFeePercent: s.serviceFeePercent });
});





