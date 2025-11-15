import UserService from '../services/user.service.mjs';
import DocumentService from '../services/document.service.mjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export default class AuthController {
    static async login(req, res) {
        const userJson = req.body;
        const username = userJson.username;
        const password =  userJson.password;
        const secret = process.env.SECRET_KEY;
        const user =  await UserService.getUserByUsername({username});
        if(user && user.comparePassword(password)) {
        const token = jwt.sign({username, password}, secret, { expiresIn: '1h' });
            res.json({ success: true,
            message: "User Logged in",
            token: token,
            userId: user.id,
            username: username
        });
        }
        else {
            res.json({success: false, message: "Login Failed."});
        }
    }

    static async register(req, res) {
        const userJson = req.body;
        const user =  await UserService.createUser(userJson);
        if(user != null) { 
            const doc = await DocumentService.createdocument(user.id);
            return res.json({
                success: true,
                message: "User Registered",
                doc: await doc.id
            });
        }
        return res.status(500).send("Please try again");
    }
}