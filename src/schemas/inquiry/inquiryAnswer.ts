import { z } from "zod";

export const inquiryAnswerSchema = z.object({
    answer: z.string().min(1),
});

export type InquiryAnswerInputType = z.infer<typeof inquiryAnswerSchema>;