import { Server as SocketIoServer } from 'socket.io'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv';
import redis from './redis.mjs';
import connectionTracker from './services/connectionTracker.mjs';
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
        const docId = socket.handshake.query.docId;
        console.log(`Socket connected... ${socket.id}`);

        socket.on('join', async (username, callback) => {
            socket.join(docId);
            callback({ success: true });
            connectionTracker.addUser(socket.id, { username, docId })
            socket.to(docId).emit('user-joined', username);
        });

        socket.on('save', async (data, callback) => {
            // console.log(data);
            try {
                await redis.set(`doc-${docId}`, data.content);
                socket.to(docId).emit('update', data.content);
                if(callback) {
                    callback({success: true});
                }
            }
            catch(error) {
                console.log("Unable to save changes", error);
                if(callback) {
                    callback({success: false, error: "Save failed"});
                }
            }
        });

        socket.on('disconnect', (reason) => {
            const disconnectedUser = connectionTracker.removeUser(socket.id);
            const isConnected = (disconnectedUser && connectionTracker.isUserInRoom(disconnectedUser.roomId));
            if(isConnected) console.log(`${disconnectedUser.username} is connected via another tab`);
            else {
                console.log(`${disconnectedUser.username} completely left the room`);
                socket.to(disconnectedUser.roomId).emit('user-left', {
                    username: disconnectedUser.username,
                    reason: reason
                })
            }
        });

        socket.on('leave-room', (reason) => {
            const removedUser = connectionTracker.removeUser(socket.id);
            const isConnected = (removedUser && connectionTracker.isUserInRoom(removedUser.roomId));
            if (isConnected) {
                const leftoverConnections = connectionTracker.getUserConnections(removedUser.username);
                for ( const socketId in leftoverConnections) connectionTracker.removeUser(socketId);
            }
            socket.to(removedUser.roomId).emit('user-left', {
                username: removedUser.username,
                reason: reason
            })
        })
    });
}