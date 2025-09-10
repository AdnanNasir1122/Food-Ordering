'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Restaurant = require('../models/Restaurant');
const { authRequired, requireRoles } = require('../middleware/auth');

// Public listing and search
router.get('/', async (req, res) => {
	const { q, category } = req.query;
	const filter = { approvalStatus: 'approved' };
	if (q) filter.name = { $regex: q, $options: 'i' };
	if (category) filter.categories = category;
	const restaurants = await Restaurant.find(filter).populate('categories', 'name');
	res.json(restaurants);
});

// Owner: list own restaurants
router.get('/mine', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const filter = req.user.role === 'owner' ? { owner: req.user.id } : {};
	const list = await Restaurant.find(filter).sort('-createdAt');
	res.json(list);
});

// Get single restaurant (public)
router.get('/:id', async (req, res) => {
	const r = await Restaurant.findById(req.params.id);
	if (!r) return res.status(404).json({ message: 'Not found' });
	if (!r.isApproved) return res.status(403).json({ message: 'Not available' });
	res.json(r);
});

// Owner: create restaurant
router.post(
	'/',
	authRequired(),
	requireRoles(['owner', 'admin']),
	[body('name').isString().isLength({ min: 2 })],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const payload = { ...req.body, owner: req.user.id };
		const created = await Restaurant.create(payload);
		try {
			const io = req.app.get('io');
			if (io) io.emit('restaurant:created', { id: created._id.toString(), name: created.name });
		} catch (e) {
			// ignore socket errors
		}
		res.status(201).json(created);
	}
);

// Owner/Admin: update
router.put('/:id', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const restaurant = await Restaurant.findById(req.params.id);
	if (!restaurant) return res.status(404).json({ message: 'Not found' });
	if (req.user.role === 'owner' && restaurant.owner.toString() !== req.user.id)
		return res.status(403).json({ message: 'Forbidden' });
	Object.assign(restaurant, req.body);
	await restaurant.save();
	res.json(restaurant);
});

// Owner/Admin: delete
router.delete('/:id', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const restaurant = await Restaurant.findById(req.params.id);
	if (!restaurant) return res.status(404).json({ message: 'Not found' });
	if (req.user.role === 'owner' && restaurant.owner.toString() !== req.user.id)
		return res.status(403).json({ message: 'Forbidden' });
	await restaurant.deleteOne();
	res.json({ success: true });
});

module.exports = router;


