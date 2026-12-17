import { z } from "zod";

export const createReplySchema = z.object({
    content: z.string().min(1),
});

export type CreateReplyInputType = z.infer<typeof createReplySchema>;