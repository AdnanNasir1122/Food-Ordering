'use strict';

const mongoose = require('mongoose');

const DishSchema = new mongoose.Schema(
	{
		restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
		name: { type: String, required: true, trim: true },
		imageUrl: { type: String },
		price: { type: Number, required: true, min: 0 },
		category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
		isAvailable: { type: Boolean, default: true },
		description: { type: String },
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Dish', DishSchema);








