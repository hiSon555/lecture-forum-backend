import { z } from "zod";
import { GenderType, RoleType } from "../../generated/prisma/enums.ts";

export const adminUpdateUserSchema = z.object({
    password: z.string().min(6).optional(),  // 패스워드 항목은 있을 수도 있고, 없을 수도 있음
    nickName: z.string().min(2),
    email: z.email(),
    phoneNumber: z.string(),
    gender: z.enum(GenderType),
    role: z.enum(RoleType),
})

export type AdminUpdateUserInputType = z.infer<typeof adminUpdateUserSchema>;