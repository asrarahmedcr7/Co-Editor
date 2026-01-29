import User from '../models/user.model.mjs';

class UserService {
    static async createUser(userData) {
        const user = new User(userData);
        await user.save();
        return user;
    }
    static async getUserByUsername(username) {
        const user = await User.findOne(username);
        return user;
    }
    static async updateUser(userId, updateData) {
        const user = await User.findByIdAndUpdate(userId, updateData, { new: true });
        return user;
    }
    static async deleteUser(userId) {
        const user = await User.findByIdAndDelete(userId);
        return user;
    }
    static async getAllUsers() {
        const users = await User.find({}, {username: 1, email: 1});
        return users;
    }
}

export default UserService;