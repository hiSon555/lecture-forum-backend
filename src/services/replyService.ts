import { ReplyCreateInput, ReplyUpdateInput } from "../generated/prisma/models/Reply.ts";
import prisma from "../config/prisma.ts";

const getReplyById = async (id: number) => {
    return await prisma.reply.findUnique({
        where: {
            id,
        },
    });
};

const createReply = async (input: ReplyCreateInput) => {
    return await prisma.reply.create({
        data: input,
    });
};

const updateReply = async (id: number, input: ReplyUpdateInput) => {
    return await prisma.reply.update({
        where: {
            id
        },
        data: input
    });
};

export default {
    getReplyById,
    createReply,
    updateReply,
};