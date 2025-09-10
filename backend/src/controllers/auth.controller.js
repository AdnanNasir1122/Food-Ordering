'use strict';

const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

function generateToken(id, role) {
	return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

const validateRegister = [
	body('name').isString().isLength({ min: 2 }),
	body('email').isEmail(),
	body('password').isLength({ min: 6 }),
	body('role').optional().isIn(['customer', 'owner', 'rider', 'admin']),
];

async function register(req, res) {
	const errors = validationResult(req);
	if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
	const { name, email, password, role } = req.body;
	const existing = await User.findOne({ email });
	if (existing) return res.status(409).json({ message: 'Email already in use' });
	const user = await User.create({ name, email, password, role: role || 'customer' });
	return res.status(201).json({
		id: user._id,
		name: user.name,
		email: user.email,
		role: user.role,
		token: generateToken(user._id, user.role),
	});
}

const validateLogin = [
	body('email').isEmail(),
	body('password').isString().isLength({ min: 6 }),
];

async function login(req, res) {
	const errors = validationResult(req);
	if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
	const { email, password } = req.body;
	const user = await User.findOne({ email }).select('+password');
	if (!user) return res.status(401).json({ message: 'Invalid credentials' });
	const ok = await user.comparePassword(password);
	if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
	return res.json({
		id: user._id,
		name: user.name,
		email: user.email,
		role: user.role,
		token: generateToken(user._id, user.role),
	});
}

module.exports = { register, login, validateRegister, validateLogin };








