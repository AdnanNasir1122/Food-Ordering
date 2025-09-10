'use strict';

const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const xss = require('xss-clean');
const dotenv = require('dotenv');
dotenv.config();

const { connectToDatabase } = require('./config/db');

const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
	cors: {
 		origin: '*',
 		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
 	}
});

// Attach io to app for access in routes/controllers
app.set('io', io);

// Middlewares
app.use(helmet());
app.use(cors({
	origin: "http://localhost:3000", // ya tumhara production domain
	credentials: true
  }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(xss());
app.use(morgan('dev'));

// Static uploads
app.use(
	"/uploads",
	express.static(path.join(__dirname, "..", "uploads"), {
	  setHeaders: (res) => {
		res.set("Access-Control-Allow-Origin", "*"); // ✅ Allow all origins
		res.set("Cross-Origin-Resource-Policy", "cross-origin"); // ✅ Important for images
	  },
	})
  );
  
// Health
app.get('/health', (req, res) => {
	res.json({ status: 'ok', time: new Date().toISOString() });
});

// Routes (scaffold)
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/restaurants', require('./routes/restaurants.routes'));
app.use('/api/dishes', require('./routes/dishes.routes'));
app.use('/api/categories', require('./routes/categories.routes'));
app.use('/api/orders', require('./routes/orders.routes'));
app.use('/api/reviews', require('./routes/reviews.routes'));
app.use('/api/riders', require('./routes/riders.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));
app.use('/api/owner', require('./routes/owner.routes'));
app.use('/api/upload', require('./routes/upload.routes'));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
	console.error('Error:', err);
	const status = err.status || 500;
	res.status(status).json({ message: err.message || 'Internal Server Error' });
});

// Socket events
io.on('connection', (socket) => {
	console.log('Socket connected', socket.id);
	socket.on('disconnect', () => {
		console.log('Socket disconnected', socket.id);
	});
});

// Start
const PORT = process.env.PORT || 5000;
connectToDatabase()
	.then(() => {
		server.listen(PORT, () => {
			console.log(`Server listening on port ${PORT}`);
		});
	})
	.catch((err) => {
		console.error('Failed to start server:', err);
		process.exit(1);
	});

module.exports = { app, server, io };


