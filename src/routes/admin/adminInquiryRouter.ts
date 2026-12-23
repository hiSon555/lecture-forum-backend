import {Router} from "express";
import adminInquiryController from "../../controllers/admin/adminInquiryController.ts";
import {validate} from "../../middlewares/validate.ts";
import {inquirySchema} from "../../schemas/inquiry/inquiry.ts";

const router = Router();

router.get("/", adminInquiryController.getInquiryList);
router.get("/:inquiryId", adminInquiryController.getInquiry);
router.post("/:inquiryId", validate(inquirySchema),adminInquiryController.InquiryAnswer);
router.delete("/:inquiryId",adminInquiryController.deleteInquiryAnswer);


export default router;