import express from "express";
import { getProfile, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.use(protect);
router.get("/me", asyncHandler(getProfile));
router.put("/me", asyncHandler(updateProfile));

export default router;
