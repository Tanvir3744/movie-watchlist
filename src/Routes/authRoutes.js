import express from "express";
import { getMe, loginUser, logoutUser, registerUser } from "../controller/authController.js";
import authMiddleware from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema } from "../validators/auth_validation.js";

// express router instance
const router = express.Router();

router.post('/register',validateRequest(registerSchema), registerUser);
router.post('/login', validateRequest(loginSchema), loginUser);
router.post('/logout',authMiddleware, logoutUser );
router.get("/me",authMiddleware, getMe)

export default router;