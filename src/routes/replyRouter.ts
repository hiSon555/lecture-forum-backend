import { Router } from "express";
import { authenticate } from "../middlewares/auth.ts";
import { ReplySchema } from "../schemas/reply/replySchema.ts";
import replyController from "../controllers/replyController.ts";
import { validate } from "../middlewares/validate.ts";

const router = Router();

router.get("/:postId", replyController.getReplyList);
router.post("/:postId", authenticate, validate(ReplySchema), replyController.createReply);
router.put("/:replyId", authenticate, validate(ReplySchema), replyController.updateReply);
router.delete("/:replyId", authenticate, replyController.deleteReply);


export default router;