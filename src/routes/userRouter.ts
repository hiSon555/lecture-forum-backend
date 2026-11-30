// 회원과 관련된 라우터 모음

import { Router } from "express";
import userController from "../controllers/userController.ts";
import {validate} from "../middlewares/validate.ts";
import {createUserSchema} from "../schemas/user/createUser.ts";
import {loginSchema} from "../schemas/user/login.ts";

const router = Router();

router.post("/create", validate(createUserSchema), userController.createUser);
router.post("/login", validate(loginSchema), userController.login)

router.put("/update", () => {})
router.delete("/delete", () => {})
router.get("/login", () => {})




export default router;