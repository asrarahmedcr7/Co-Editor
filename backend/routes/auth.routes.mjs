import { Router } from "express";
import AuthController from "../controllers/auth.controller.mjs";

const router = new Router();
router.post('/login', (req, res) => AuthController.login(req, res));
router.post('/register', (req, res) => AuthController.register(req, res));

export default router;