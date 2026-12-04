import { z } from "zod";
import { RoleType } from "../../generated/prisma/enums.ts";
import { createUserSchema } from "./createUser.ts";

// zod 패키지를 통해 검증할 Input값에 대한 객체 모양 생성
export const adminCreateUserSchema = createUserSchema.extend({
    role: z.enum(RoleType),
});

export type AdminCreateUserInputType = z.infer<typeof adminCreateUserSchema>;