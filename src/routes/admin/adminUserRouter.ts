import { Router } from "express";
import adminUserController from "../../controllers/admin/adminUserController.ts";
import { adminCreateUserSchema } from "../../schemas/user/adminCreateUser.ts";
import { validate } from "../../middlewares/validate.ts";
import { adminUpdateUserSchema } from "../../schemas/user/adminUpdateUser.ts";


const router = Router();

router.get("/:id", adminUserController.getUserById)     // 수정 화면에서 input값을 집어넣으려면 써야 됨
router.get("/", adminUserController.getUserList);       // 목록 화면
router.post("/create", validate(adminCreateUserSchema), adminUserController.createUser);    // 생성 화면
router.patch("/:id", validate(adminUpdateUserSchema), adminUserController.updateUser)       // 수정 화면
router.delete("/:id", adminUserController.deleteUser)   // 삭제 기능

export default router;