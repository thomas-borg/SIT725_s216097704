const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const PORT = 3000;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/booksDB');

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

// App and middleware
const app = express();
app.disable('x-powered-by');
app.use(express.static(__dirname + '/public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Import route file
const booksRoutes = require('./routes/books.routes');

// Mount the route at /api/books
app.use('/api/books', booksRoutes);

// Integrity check
app.get('/api/integrity-check42', (req, res) => res.sendStatus(204));

// 404 and error handlers
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 400, message: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

// HTTP server shared by Express and Socket.IO
const server = http.createServer(app);
const io = new Server(server);

// Make io available to controllers through req.app
app.set('io', io);

// Send the number of connected readers to every client
function broadcastReaderCount() {
  io.emit('readerCount', io.of('/').sockets.size);
}

// Log each client that connects and disconnects, and update the reader count
io.on('connection', (socket) => {
  console.log(`Reader connected: ${socket.id}`);
  broadcastReaderCount();

  socket.on('disconnect', () => {
    console.log(`Reader disconnected: ${socket.id}`);
    broadcastReaderCount();
  });
});

server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
