import { Router } from "express";
import DocumentController from "../controllers/document.controller.mjs";

const router = new Router();
router.get('/:id', (req, res) => DocumentController.getDocumentById(req, res));
router.get('/byUser/:userId', (req, res) => DocumentController.getDocumentsByUser(req, res));

export default router;