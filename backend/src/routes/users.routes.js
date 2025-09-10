'use strict';

const router = require('express').Router();
const User = require('../models/User');
const { authRequired } = require('../middleware/auth');

router.get('/me', authRequired(), async (req, res) => {
	const user = await User.findById(req.user.id);
	if (!user) return res.status(404).json({ message: 'Not found' });
	res.json({ id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address, avatarUrl: user.avatarUrl, vehicleInfo: user.vehicleInfo });
});

router.patch('/me', authRequired(), async (req, res) => {
	const allowed = ['name', 'phone', 'address', 'avatarUrl', 'vehicleInfo'];
	const update = {};
	for (const k of allowed) if (k in req.body) update[k] = req.body[k];
	const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
	if (!user) return res.status(404).json({ message: 'Not found' });
	res.json({ id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address, avatarUrl: user.avatarUrl, vehicleInfo: user.vehicleInfo });
});

module.exports = router;


