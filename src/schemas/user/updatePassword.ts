import { z } from "zod";

export const updatePasswordSchema = z.object({
    prevPassword: z.string().min(1),
    nextPassword: z.string().min(1),
})

export type UpdatePasswordInputType = z.infer<typeof updatePasswordSchema>;