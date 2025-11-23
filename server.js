import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import linkRoutes from "./routes/linkRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected successfully"))
.catch(err => {
    console.error("MongoDB connection error:", err.message);
});

// Health Check
app.get("/healthz", (req, res) =>
    res.json({
        ok: true,
        version: process.env.APP_VERSION || "1.0",
        uptime: process.uptime(),
    })
);

// Serve UI (optional)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

// Main Routes
app.use("/", linkRoutes);

// Start server
app.listen(process.env.PORT, () =>
    console.log(`Server running on port ${process.env.PORT}`)
);
