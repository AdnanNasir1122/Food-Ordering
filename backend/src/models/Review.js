'use strict';

const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
	{
		customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
		dish: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish' },
		stars: { type: Number, required: true, min: 1, max: 5 },
		comment: { type: String },
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Review', ReviewSchema);








