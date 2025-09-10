'use strict';

const router = require('express').Router();
const { authRequired, requireRoles } = require('../middleware/auth');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

router.use(authRequired(), requireRoles(['admin']));

router.get('/users', async (req, res) => {
	const users = await User.find().sort('-createdAt');
	res.json(users);
});

router.patch('/users/:id/status', async (req, res) => {
	const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
	if (!user) return res.status(404).json({ message: 'Not found' });
	res.json(user);
});

router.get('/restaurants/pending', async (req, res) => {
	const list = await Restaurant.find({ approvalStatus: 'pending' }).sort('-createdAt');
	res.json(list);
});

// All restaurants
router.get('/restaurants', async (req, res) => {
	const list = await Restaurant.find().sort('-createdAt');
	res.json(list);
});

router.patch('/restaurants/:id/approve', async (req, res) => {
	const updated = await Restaurant.findByIdAndUpdate(
		req.params.id,
		{ isApproved: true, approvalStatus: 'approved' },
		{ new: true }
	);
	if (!updated) return res.status(404).json({ message: 'Not found' });
	res.json(updated);
});

// Reject restaurant
router.patch('/restaurants/:id/reject', async (req, res) => {
	const updated = await Restaurant.findByIdAndUpdate(
		req.params.id,
		{ isApproved: false, approvalStatus: 'rejected' },
		{ new: true }
	);
	if (!updated) return res.status(404).json({ message: 'Not found' });
	res.json(updated);
});

// Admin: delete restaurant
router.delete('/restaurants/:id', async (req, res) => {
	const r = await Restaurant.findByIdAndDelete(req.params.id);
	if (!r) return res.status(404).json({ message: 'Not found' });
	res.json({ success: true });
});

// Admin: delete user
router.delete('/users/:id', async (req, res) => {
	const u = await User.findByIdAndDelete(req.params.id);
	if (!u) return res.status(404).json({ message: 'Not found' });
	res.json({ success: true });
});

module.exports = router;



