import UserService from "../services/user.service.mjs";
export default class UsersController {
    static async getAllUsers(req, res) {
        try {
            const users = await UserService.getAllUsers();
            res.status(200).json({
                success: true,
                users
            });
        }
        catch(error) {
            res.status(500).json({
                error
            })
        }
    }
}