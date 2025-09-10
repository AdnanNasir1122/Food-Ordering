'use strict';

const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
	{
		customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
		rider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
		items: [
			{
				dish: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
				name: { type: String, required: true },
				price: { type: Number, required: true },
				quantity: { type: Number, required: true, min: 1 },
			}
		],
		deliveryAddress: { type: String, required: true },
		paymentMethod: { type: String, enum: ['cod', 'card'], default: 'cod' },
		paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
		status: {
			type: String,
			enum: ['placed', 'accepted', 'rejected', 'preparing', 'ready', 'on_the_way', 'picked_up', 'delivered', 'cancelled'],
			default: 'placed',
		},
		subtotal: { type: Number, required: true },
		deliveryFee: { type: Number, default: 0 },
		serviceFee: { type: Number, default: 0 },
		total: { type: Number, required: true },
		statusTimestamps: {
			placedAt: { type: Date, default: () => new Date() },
			acceptedAt: { type: Date },
			rejectedAt: { type: Date },
			preparingAt: { type: Date },
			readyAt: { type: Date },
			onTheWayAt: { type: Date },
			pickedUpAt: { type: Date },
			deliveredAt: { type: Date },
			cancelledAt: { type: Date },
		},
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);





