'use strict';

const jwt = require('jsonwebtoken');
const User = require('../models/User');

function authRequired() {
	return async (req, res, next) => {
		try {
			const authHeader = req.headers.authorization || '';
			const token = authHeader.startsWith('Bearer ')
				? authHeader.substring(7)
				: null;
			if (!token) return res.status(401).json({ message: 'Unauthorized' });
			const payload = jwt.verify(token, process.env.JWT_SECRET);
			const user = await User.findById(payload.id).select('+password');
			if (!user || !user.isActive) return res.status(401).json({ message: 'Unauthorized' });
			req.user = { id: user._id.toString(), role: user.role };
			next();
		} catch (err) {
			return res.status(401).json({ message: 'Unauthorized' });
		}
	};
}

function requireRoles(roles) {
	return (req, res, next) => {
		if (!req.user || !roles.includes(req.user.role)) {
			return res.status(403).json({ message: 'Forbidden' });
		}
		next();
	};
}

module.exports = { authRequired, requireRoles };








