'use strict';

const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const { authRequired, requireRoles } = require('../middleware/auth');

router.get('/', async (req, res) => {
	const { restaurant, q, category } = req.query;
	const filter = {};
	if (restaurant) filter.restaurant = restaurant;
	if (category) filter.category = category;
	if (q) filter.name = { $regex: q, $options: 'i' };
	const dishes = await Dish.find(filter).populate('category', 'name');
	res.json(dishes);
});

router.post(
	'/',
	authRequired(),
	requireRoles(['owner', 'admin']),
	[body('restaurant').isMongoId(), body('name').isString().isLength({ min: 2 }), body('price').isFloat({ gt: 0 })],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		const restaurant = await Restaurant.findById(req.body.restaurant);
		if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
		if (req.user.role === 'owner' && restaurant.owner.toString() !== req.user.id)
			return res.status(403).json({ message: 'Forbidden' });
		const created = await Dish.create(req.body);
		res.status(201).json(created);
	}
);

router.put('/:id', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const dish = await Dish.findById(req.params.id).populate('restaurant');
	if (!dish) return res.status(404).json({ message: 'Not found' });
	if (req.user.role === 'owner' && dish.restaurant.owner.toString() !== req.user.id)
		return res.status(403).json({ message: 'Forbidden' });
	Object.assign(dish, req.body);
	await dish.save();
	res.json(dish);
});

router.delete('/:id', authRequired(), requireRoles(['owner', 'admin']), async (req, res) => {
	const dish = await Dish.findById(req.params.id).populate('restaurant');
	if (!dish) return res.status(404).json({ message: 'Not found' });
	if (req.user.role === 'owner' && dish.restaurant.owner.toString() !== req.user.id)
		return res.status(403).json({ message: 'Forbidden' });
	await dish.deleteOne();
	res.json({ success: true });
});

module.exports = router;








