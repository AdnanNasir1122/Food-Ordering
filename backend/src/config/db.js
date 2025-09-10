'use strict';

const mongoose = require('mongoose');

async function connectToDatabase() {
	const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/food-delivery';
	mongoose.set('strictQuery', true);
	await mongoose.connect(mongoUri, {
		serverSelectionTimeoutMS: 5000,
	});
	console.log('MongoDB connected');
}

module.exports = { connectToDatabase };



