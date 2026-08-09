import { Router } from "express";
import { createMessage, getMessages } from "../controllers/messageController";
import { verifyToken, requireRole } from "../middleware/authMiddleware";

const router = Router();
router.use(verifyToken, requireRole(["employee", "employer"]));
router.get("/", getMessages);
router.post("/", createMessage);

export default router;
