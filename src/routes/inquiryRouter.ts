import { Router } from "express";
import { authenticate } from "../middlewares/auth.ts";
import inquiryController from "../controllers/inquiryController.ts";
import { validate } from "../middlewares/validate.ts";
import { inquirySchema } from "../schemas/inquiry/inquiry.ts";

const router = Router();

router.get("/", authenticate, inquiryController.getInquiryList);
router.get("/:inquiryId", authenticate, inquiryController.getInquiry);
router.post("/", authenticate, validate(inquirySchema), inquiryController.createInquiry);
router.patch(
    "/:inquiryId",
    authenticate,
    validate(inquirySchema),
    inquiryController.updateInquiry,
);
router.delete("/:inquiryId", authenticate, inquiryController.deleteInquiry);

export default router;
