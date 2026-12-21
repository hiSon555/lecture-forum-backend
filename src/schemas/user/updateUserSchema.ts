import { z } from "zod";

export const updateUserSchema = z.object({
    nickName: z.string().min(2).max(10),
    email: z.email(),
    phoneNumber: z.string().min(12).max(13),
});

export type UpdateUserInputType = z.infer<typeof updateUserSchema>;