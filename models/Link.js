import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            minlength: 6,
            maxlength: 8,
        },
        target_url: {
            type: String,
            required: true,
        },
        total_clicks: {
            type: Number,
            default: 0,
        },
        last_clicked_at: {
            type: Date,
        },
    },
    { timestamps: true } // createdAt, updatedAt
);

export default mongoose.model("Link", linkSchema);
