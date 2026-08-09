import { Router } from "express";
import {
  getStats,
  getUsers,
  getVerificationQueue,
  verifyEmployee,
  verifyEmployer,
  patchUserStatus,
  getAdminJobs,
  getAdminEmployers,
  getAdminUsers,
  getAuditLog,
} from "../controllers/adminController";
import { verifyToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

// All admin routes require a valid token AND admin role (server-side enforcement)
router.use(verifyToken, requireRole("admin"));

router.get("/stats", getStats);
router.get("/users", getAdminUsers);
router.get("/employers", getAdminEmployers);
router.get("/jobs", getAdminJobs);
router.get("/verifications", getVerificationQueue);
router.get("/audit-log", getAuditLog);
router.patch("/verify/employee/:id", verifyEmployee);
router.patch("/verify/employer/:id", verifyEmployer);
router.patch("/users/:id/status", patchUserStatus);

export default router;
