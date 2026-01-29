import { Router } from "express";
import UsersController from "../controllers/users.controller.mjs";

const router = new Router();
router.get('/all-users', (req, res) => UsersController.getAllUsers(req, res));

export default router;