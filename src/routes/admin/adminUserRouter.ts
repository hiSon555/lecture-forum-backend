import { Router } from "express";
import adminUserController from "../../controllers/admin/adminUserController.ts";
import { adminCreateUserSchema } from "../../schemas/user/adminCreateUser.ts";
import { validate } from "../../middlewares/validate.ts";
import { adminUpdateUserSchema } from "../../schemas/user/adminUpdateUser.ts";


const router = Router();

router.get("/:id", adminUserController.getUserById)
router.post("/create", validate(adminCreateUserSchema), adminUserController.createUser);
router.patch("/:id", validate(adminUpdateUserSchema), adminUserController.updateUser)
router.delete("/:id", adminUserController.deleteUser)

export default router;