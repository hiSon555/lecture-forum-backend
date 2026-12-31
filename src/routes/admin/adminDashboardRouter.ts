import { Router } from "express";
import adminDashboardController from "../../controllers/admin/adminDashboardController.ts";

const router = Router();

router.get("/", adminDashboardController.getDashboardAdmin);

export default router;