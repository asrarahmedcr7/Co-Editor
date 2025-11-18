import DocumentService from "../services/document.service.mjs";

export default class DocumentController {
    static async getDocumentById(req, res) {
        const id = req.params.id;
        try {
            const doc = await DocumentService.getdocumentById(id);
            res.status(200).json({
                success: true,
                data: doc
            })
        }
        catch(err) {
            console.log(err);
        }
    }
    static async getDocumentsByUser(req, res) {
        const userId = req.params.userId;
        try {
            const docs = await DocumentService.getDocumentsByUser(userId)
            res.status(200).json({
                success: true,
                data: docs
            })
        }
        catch(err) {
            console.log(err);
        }
    }
    static async addCollaborator(req, res) {
        const docId = req.params.id;
        const username = req.body.username;
        try {
            const result = await DocumentService.addCollaborator(docId, username);
            if (result == -1) return res.status(200).json({ success: false, message: "User not found" });
            else if (result == 0) return res.status(200).json({ success: false, message: "User already exists" });
            else res.status(200).json({ success: true, username: result});
        }
        catch(err) {
            console.log(err);
        }
    }
}