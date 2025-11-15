import Document from '../models/document.model.mjs';
import mongoose from 'mongoose';
export default class DocumentService {
    static async createdocument(userId) {
        const document = new Document({
            owner: userId,
            title: "Untitled Document",
            content: ""
        });
        await document.save();
        return document;
    }
    static async getdocumentById(documentId) {
        const document = await Document.findById(documentId);
        return document;
    }
    static async updatedocument(documentId, updateData) {
        const document = await Document.findByIdAndUpdate(documentId, {content: updateData}, { new: true });
        return document;
    }
    static async deletedocument(documentId) {
        const document = await Document.findByIdAndDelete(documentId);
        return document;
    }
    static async getDocumentsByUser(userId) {
        const objet_userId = mongoose.Types.ObjectId.createFromHexString(userId);
        const docs = await Document.find({
            $or: [
                {'owner': objet_userId},
                {'collaborators': objet_userId}
            ]
        });
        return docs;
    }  
}