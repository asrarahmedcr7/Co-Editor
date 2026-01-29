import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import http from 'http';
import socketConnect from './socket.mjs';
import documentRoutes from './routes/document.routes.mjs';
import authRoutes from './routes/auth.routes.mjs';
import backupService from './backup/backupService.mjs';
import userRoutes from './routes/users.routes.mjs';
// import User from './models/user.model.mjs';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/documents', documentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

dotenv.config();
const url = process.env.URL.toString();
const port = process.env.PORT;
mongoose.connect(url);

// User.createCollection();
// MyDocument.createCollection();
const server = http.createServer(app);
backupService.start();
socketConnect(server);
server.listen(port, () => {
    console.log(`Listening at http://localhost:${port}`);
})