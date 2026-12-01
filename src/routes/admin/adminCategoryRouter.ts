
// 관리자용 Category 라우터 : /admin/category가 붙어야 도착

import { Router } from "express";
import adminCategoryController from "../../controllers/admin/adminCategoryController.ts";
import { validate } from "../../middlewares/validate.ts";
import { createCategorySchema } from "../../schemas/category/createCategory.ts";

const router = Router();

router.get("/", validate(createCategorySchema),adminCategoryController.createCategory);

export default router;