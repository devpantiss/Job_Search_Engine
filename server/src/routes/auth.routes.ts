import { Router } from "express";
import { login, logout, refresh, registerEmployee, registerEmployer, registerAdmin, forgotPassword } from "../controllers/authController";

const router = Router();

router.post("/login", login);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/register/employee", registerEmployee);
router.post("/register/employer", registerEmployer);
router.post("/register/admin", registerAdmin);
// STUB: email delivery not wired — logs request, returns 200 with note
router.post("/forgot-password", forgotPassword);

export default router;

