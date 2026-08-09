import { Router } from "express";
import { getJobs, getJobById, createJob, updateJob, patchJobStatus, deleteJob, getSavedJobs, saveJob, removeSavedJob } from "../controllers/jobController";
import { verifyToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getJobs);
router.get("/saved", verifyToken, requireRole("employee"), getSavedJobs);
router.post("/:id/save", verifyToken, requireRole("employee"), saveJob);
router.delete("/:id/save", verifyToken, requireRole("employee"), removeSavedJob);
router.get("/:id", getJobById);

// Protected routes
router.post("/", verifyToken, requireRole("employer"), createJob);
router.put("/:id", verifyToken, requireRole("employer"), updateJob);
router.patch("/:id/status", verifyToken, requireRole(["employer", "admin"]), patchJobStatus);
router.delete("/:id", verifyToken, requireRole("admin"), deleteJob);

export default router;
