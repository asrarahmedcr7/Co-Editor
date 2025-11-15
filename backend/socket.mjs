import { Server as SocketIoServer } from 'socket.io'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv';
import DocumentService from './services/document.service.mjs';
dotenv.config();

export default function socketConnect(server) {
    const io = new SocketIoServer(server, {
                cors: {
                    origin: '*',
                    methods: ['GET', 'POST']
                }
                });

    io.use((socket, next) => {
        const token = socket.handshake.query.token;

        if (!token) {
            return next(new Error('Authentication token required'));
        }

        try {
            const decoded = jwt.verify(token, process.env.SECRET_KEY);
            socket.user = decoded;
            next();
        } catch (err) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
    console.log(`Socket connected... ${socket.id}`);

    let saveTimeout = null;
    let latestContent = '';
    let docId = '';

    socket.on('join', (data) => {
        docId = data.docId;
        socket.join(docId);
        console.log(`User joined doc: ${docId}`);
    });

    socket.on('save', (data) => {
        latestContent = data.content;
        docId = data.id;

        // Broadcast content to other users
        socket.to(docId).emit('update', latestContent);

        // Reset the save buffer timer
        if (saveTimeout) clearTimeout(saveTimeout);

        // Set a new buffer delay (e.g., 5 seconds)
        saveTimeout = setTimeout(async () => {
            try {
                await DocumentService.updatedocument(docId, latestContent);
                console.log(`Document ${docId} auto-saved.`);
            } catch (err) {
                console.error(`Failed to save document ${docId}:`, err);
            }
        }, 5000);
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        // Optionally notify others in the room
        socket.to(docId).emit('user-disconnected', { userId: socket.id });
    });
});
}