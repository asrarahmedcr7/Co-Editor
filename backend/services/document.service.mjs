import Document from '../models/document.model.mjs';
import mongoose from 'mongoose';
import User from '../models/user.model.mjs';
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
        const document = await Document.findById(documentId)
        .populate('collaborators', 'username')
        .populate('owner', 'username');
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
    static async addCollaborator(docId, username) {

        const collaborator = await User.findOne({ username: username });
        if (!collaborator) return -1;

        const doc = await Document.findByIdAndUpdate(docId, 
            { $addToSet: { collaborators:  collaborator._id } },
            { new: true }
        );
        if(!doc.isNew) return 0;
        return 1;
    }
}