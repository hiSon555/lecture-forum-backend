import { z } from "zod";
import { updatePostSchema } from "./updatePost.ts";

export const createPostSchema = updatePostSchema.extend({
    categoryId: z.number().positive("유효한 카테고리 ID가 필요합니다."),
});

export type CreatePostInputType = z.infer<typeof createPostSchema>;