import express from "express";
import { loginUser, logoutUser, registerUser } from "../controller/authController.js";
import authMiddleware from "../middleware/auth.js";

// express router instance
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser, authMiddleware);

export default router;