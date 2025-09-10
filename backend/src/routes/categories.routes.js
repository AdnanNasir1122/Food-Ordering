'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Category = require('../models/Category');
const { authRequired, requireRoles } = require('../middleware/auth');

router.get('/', async (req, res) => {
	const categories = await Category.find({ isActive: true }).sort('name');
	res.json(categories);
});

router.post(
	'/',
	authRequired(),
	requireRoles(['admin']),
	[body('name').isString().isLength({ min: 2 })],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const { name, icon } = req.body;
		const existing = await Category.findOne({ name });
		if (existing) return res.status(409).json({ message: 'Category exists' });
		const created = await Category.create({ name, icon });
		res.status(201).json(created);
	}
);

router.put(
	'/:id',
	authRequired(),
	requireRoles(['admin']),
	[body('name').optional().isString().isLength({ min: 2 })],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const updated = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!updated) return res.status(404).json({ message: 'Not found' });
		res.json(updated);
	}
);

router.delete('/:id', authRequired(), requireRoles(['admin']), async (req, res) => {
	const deleted = await Category.findByIdAndDelete(req.params.id);
	if (!deleted) return res.status(404).json({ message: 'Not found' });
	res.json({ success: true });
});

module.exports = router;








