import { z } from "zod";

export const updatePostSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
    option1Text: z.string().max(50).optional(),
    option2Text: z.string().max(50).optional(),
});

export type UpdatePostInputType = z.infer<typeof updatePostSchema>;
