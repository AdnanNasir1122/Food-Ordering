'use strict';

const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema(
	{
		deliveryFee: { type: Number, default: 50 },
		serviceFeePercent: { type: Number, default: 0 },
	},
	{ timestamps: true }
);

SettingsSchema.statics.getSingleton = async function () {
	let doc = await this.findOne();
	if (!doc) doc = await this.create({});
	return doc;
};

module.exports = mongoose.model('Settings', SettingsSchema);




