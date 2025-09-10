'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const { authRequired } = require('../middleware/auth');

router.get('/', async (req, res) => {
	const { restaurant, dish } = req.query;
	const filter = {};
	if (restaurant) filter.restaurant = restaurant;
	if (dish) filter.dish = dish;
	const reviews = await Review.find(filter).sort('-createdAt');
	res.json(reviews);
});

router.post(
	'/',
	authRequired(),
	[body('stars').isInt({ min: 1, max: 5 }), body('comment').optional().isString()],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const payload = { ...req.body, customer: req.user.id };
		const created = await Review.create(payload);
		res.status(201).json(created);
	}
);

router.delete('/:id', authRequired(), async (req, res) => {
	const review = await Review.findById(req.params.id);
	if (!review) return res.status(404).json({ message: 'Not found' });
	if (review.customer.toString() !== req.user.id && req.user.role !== 'admin')
		return res.status(403).json({ message: 'Forbidden' });
	await review.deleteOne();
	res.json({ success: true });
});

module.exports = router;








