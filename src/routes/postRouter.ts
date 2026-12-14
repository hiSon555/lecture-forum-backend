import { Router } from "express";
import { authenticate } from "../middlewares/auth.ts";
import postController from "../controllers/postController.ts";
import { validate } from "../middlewares/validate.ts";
import { createPostSchema } from "../schemas/post/createPost.ts";
import { updatePostSchema } from "../schemas/post/updatePost.ts";
import { votePostSchema } from "../schemas/post/votePostSchema.ts";

const router = Router();

router.get("/", postController.getPostList);
router.get("/:id", authenticate, postController.getPostById);
router.post("/", authenticate, validate(createPostSchema), postController.createPost);
router.patch("/:id", authenticate, validate(updatePostSchema), postController.updatePost)
router.delete("/:id", authenticate, postController.deletePost);

router.post("/:id/vote", authenticate, validate(votePostSchema), postController.votePost);
router.delete("/:id/vote", authenticate, postController.cancelVotePost);

export default router;