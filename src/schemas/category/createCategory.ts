import { z } from "zod";
import { CategoryState } from "../../generated/prisma/enums.ts";


export const createCategorySchema = z.object({
    name: z.string().min(1),
    status:z.enum(CategoryState)
})




export type CreateCategoryInputType = z.infer<typeof createCategorySchema>;