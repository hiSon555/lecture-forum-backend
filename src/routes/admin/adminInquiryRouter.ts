import {Router} from "express";
import adminInquiryController from "../../controllers/admin/adminInquiryController.ts";
import {validate} from "../../middlewares/validate.ts";
import {inquiryAnswerSchema} from "../../schemas/inquiry/inquiryAnswer.ts";

const router = Router();

router.get("/", adminInquiryController.getInquiryList);
router.get("/:inquiryId", adminInquiryController.getInquiry);
router.post("/:inquiryId", validate(inquiryAnswerSchema),adminInquiryController.inquiryAnswer);
router.delete("/:inquiryId",adminInquiryController.deleteInquiryAnswer);


export default router;