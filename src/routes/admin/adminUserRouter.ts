import { Router } from "express";
import adminUserController from "../../controllers/admin/adminUserController.ts";


const router = Router();

router.post("/create", adminUserController.createUser);

export default router;