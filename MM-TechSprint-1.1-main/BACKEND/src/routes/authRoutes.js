import express from "express";
import { signup, login } from "../controllers/authController.js";
import { getCurrentUser } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { signupValidationRules, validate } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.post("/signup", signupValidationRules(), validate, signup);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);

export default router;