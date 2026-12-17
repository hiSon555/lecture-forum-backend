import { Router } from "express";
import { authenticate } from "../middlewares/auth.ts";
import { createReplySchema } from "../schemas/reply/createReply.ts";
import replyController from "../controllers/replyController.ts";
import { validate } from "../middlewares/validate.ts";

const router = Router();

router.get("/", );
router.post("/:postId", authenticate, validate(createReplySchema), replyController.createReply);
router.patch("/:id", authenticate,);
router.delete("/:id", authenticate,);


export default router;