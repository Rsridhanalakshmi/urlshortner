import express from "express";
import {
    createLink,
    getAllLinks,
    getStats,
    deleteLink,
    redirectCode,
} from "../controllers/linkController.js";

const router = express.Router();

// API Routes
router.post("/api/links", createLink);
router.get("/api/links", getAllLinks);
router.get("/api/links/:code", getStats);
router.delete("/api/links/:code", deleteLink);

// Redirect Route
router.get("/:code", redirectCode);

export default router;
