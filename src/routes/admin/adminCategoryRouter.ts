
// 관리자용 Category 라우터 : /admin/category가 붙어야 도착

import { Router } from "express";
import adminCategoryController from "../../controllers/admin/adminCategoryController.ts";
import { validate } from "../../middlewares/validate.ts";
import { createCategorySchema } from "../../schemas/category/createCategory.ts";
import { adminUpdateCategorySchema } from "../../schemas/category/updateCategory.ts";

const router = Router();

router.get("/", adminCategoryController.getCategoryList);
router.get("/edit/:id", adminCategoryController.getCategoryById)
router.post("/", validate(createCategorySchema),adminCategoryController.createCategory);
router.patch("/:id", validate(adminUpdateCategorySchema), adminCategoryController.updateCategory)
router.patch("/:id/toggle", adminCategoryController.toggleCategoryStatus)

export default router;