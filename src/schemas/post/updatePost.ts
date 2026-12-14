import { z } from "zod";

export const updatePostSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
});

export type UpdatePostInputType = z.infer<typeof updatePostSchema>;