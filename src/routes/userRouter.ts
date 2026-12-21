// 회원과 관련된 라우터 모음

import { Router } from "express";
import userController from "../controllers/userController.ts";
import {validate} from "../middlewares/validate.ts";
import {createUserSchema} from "../schemas/user/createUser.ts";
import {loginSchema} from "../schemas/user/login.ts";
import { authenticate } from "../middlewares/auth.ts";
import { updateUserSchema } from "../schemas/user/updateUserSchema.ts";
import { updatePasswordSchema } from "../schemas/user/updatePassword.ts";

const router = Router();

router.get("/user", authenticate, userController.getMe);
router.post("/create", validate(createUserSchema), userController.createUser);
router.post("/login", validate(loginSchema), userController.login);
router.patch("/", authenticate, validate(updateUserSchema), userController.updateUser)
router.put("/", authenticate, validate(updatePasswordSchema), userController.updatePassword);
router.delete("/delete", () => {})





export default router;