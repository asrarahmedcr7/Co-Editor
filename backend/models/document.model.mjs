import mongoose from "mongoose";
import User from "./user.model.mjs";

const MyDocumentSchema = new mongoose.Schema({
    title: {
        type: String,
        maxlength: [100, "Thats as long as it gets"],
        default: "Untitled Document"
    },
    content: {
        type: Object,
        default: { ops: [] }
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    collaborators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    versions: [{
        content: { type: Object },
        timestamp: { type: Date, default: Date.now },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    }]
}, { timestamps: true });

MyDocumentSchema.post('save', async function (doc) {
    await User.findByIdAndUpdate(doc.owner, {
        $push: {
            documents: doc._id
        }
    })
})

const MyDocument = mongoose.model("MyDocument", MyDocumentSchema);

export default MyDocument;