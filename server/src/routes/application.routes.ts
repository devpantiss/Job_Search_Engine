import { Router } from "express";
import { getApplications, getApplicationById, createApplication, patchApplicationStatus, deleteApplication } from "../controllers/applicationController";
import { verifyToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.use(verifyToken);

router.get("/", getApplications);
router.get("/:id", getApplicationById);
router.post("/", requireRole("employee"), createApplication);
router.patch("/:id/status", requireRole("employer"), patchApplicationStatus);
router.delete("/:id", requireRole("employee"), deleteApplication);

export default router;
