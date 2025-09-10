'use strict';

const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema(
	{
		owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		name: { type: String, required: true, trim: true },
		logoUrl: { type: String },
		description: { type: String },
		address: { type: String },
		location: {
			type: { type: String, enum: ['Point'], default: 'Point' },
			coordinates: { type: [Number], index: '2dsphere', default: [0, 0] }, // [lng, lat]
		},
		categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
		approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
		isApproved: { type: Boolean, default: false },
		isOpen: { type: Boolean, default: true },
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Restaurant', RestaurantSchema);



