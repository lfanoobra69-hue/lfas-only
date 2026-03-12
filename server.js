 const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const DATA_FILE = path.join(__dirname, 'messages.json');

let messageHistory = [];
if (fs.existsSync(DATA_FILE)) {
    try {
        messageHistory = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
        messageHistory = [];
    }
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
    socket.emit('load history', messageHistory);

    socket.on('chat message', (data) => {
        data.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        messageHistory.push(data);
        fs.writeFileSync(DATA_FILE, JSON.stringify(messageHistory, null, 2));
        io.emit('chat message', data);
    });

    socket.on('typing', (data) => {
        socket.broadcast.emit('typing', data);
    });
});

server.listen(3000, () => {
    console.log('Server is running at http://localhost:3000');
});
