import { Router } from "express";
import { authenticate } from "../middlewares/auth.ts";
import mainController from "../controllers/mainController.ts";

const router = Router();

router.get("/", mainController.getDashboard);

export default router;