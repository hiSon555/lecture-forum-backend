import { ReplyCreateInput } from "../generated/prisma/models/Reply.ts";
import prisma from "../config/prisma.ts";

const createReply = async (input: ReplyCreateInput) => {
    return await prisma.reply.create({
        data: input
    });
};

export default {
    createReply,
}