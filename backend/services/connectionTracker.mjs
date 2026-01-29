class ConnectionTracker {
    constructor() {
        this.connectedUsers = new Map();
        this.userSockets = new Map();
        this.roomUsers = new Map();
    }
    addUser(socketId, {
        username,
        roomId
    }) {
        this.connectedUsers.set(socketId, { username, roomId });
        if(!this.userSockets.has(username)) this.userSockets.set(username, new Set());
        this.userSockets.get(username).add(socketId);
        if(!this.roomUsers.has(roomId)) this.roomUsers.set(roomId, new Set());
        if(!this.roomUsers.get(roomId).has(username)) this.roomUsers.get(roomId).add(username);
        console.log(`${username} connected to room ${roomId}`);
    }

    removeUser(socketId) {
        const connection = this.connectedUsers.get(socketId);
        const { username, roomId } = connection;
        if(!connection) return null;
        this.connectedUsers.delete(socketId);
        const userSocketSet = this.userSockets.get(username);
        if(userSocketSet) {
            userSocketSet.delete(socketId);
            if(userSocketSet.size === 0) this.userSockets.delete(username);
            const roomUserSet = this.roomUsers.get(roomId);
            if(roomUserSet) roomUserSet.delete(username);
            if(roomUserSet.length === 0) this.roomUsers.delete(roomId);
        }
        console.log(`${username} disconnected`);
        return connection;
    }

    getUsersInRoom(roomId) {
        const usersInRoom = [];
        const usernameSet = this.roomUsers.get(roomId);
        for (const username in usernameSet) {
            const socketIds = this.userSockets.get(username);
            for (const socketId in socketIds) {
                const conn = this.connectedUsers.get(socketId);
                if (conn) {
                    usersInRoom.push(username);
                    break;
                }
            }
        }
        return usersInRoom;
    }

    getUserBySocket(socketId) {
        return this.connectedUsers.get(socketId);
    }

    isUserInRoom(username, roomId) {
        const roomUsersSet = this.roomUsers.get(roomId);
        if (roomUsersSet && roomUsersSet.has(username)) return true;
        return false;
    }

    getUserConnections(username) {
        return this.userSockets.get(username);
    }

}

const connectionTracker = new ConnectionTracker();
export default connectionTracker;