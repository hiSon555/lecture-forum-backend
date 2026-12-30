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

// 미들웨어만 통과시키고 (성공 시 res 박스엔 아무것도 담기지 않은 상태) 라면,
// 프론트엔드는 그러면 아무런 응답을 받지 못 하는가? 백엔드는 침묵할 것인가? => 응답은 함
// 빈 res 박스가 출하된 꼴      => statusCode = 200, body = ""
router.get("/user", authenticate, userController.getMe);
router.post("/create", validate(createUserSchema), userController.createUser);
router.post("/login", validate(loginSchema), userController.login);
router.patch("/", authenticate, validate(updateUserSchema), userController.updateUser)
router.put("/", authenticate, validate(updatePasswordSchema), userController.updatePassword);
router.delete("/delete", () => {})





export default router;