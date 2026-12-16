const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });
console.log('Chat WebSocket server running on ws://localhost:8080');

wss.on('connection', (ws) => {
    console.log('New user joined the chat');

    ws.on('message', (data) => {
        const message = data.toString();
        console.log(`Broadcasting: ${message}`);

        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    });

    ws.on('close', () => console.log('User left the chat'));
});
