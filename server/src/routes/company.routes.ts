import { Router } from "express";
import { getEmployeeCompanies, getEmployeeCompanyById } from "../controllers/companyController";
import { requireRole, verifyToken } from "../middleware/authMiddleware";

const router = Router();
router.get("/", verifyToken, requireRole("employee"), getEmployeeCompanies);
router.get("/:id", verifyToken, requireRole("employee"), getEmployeeCompanyById);

export default router;
