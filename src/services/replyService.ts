import { ReplyCreateInput, ReplyUpdateInput } from "../generated/prisma/models/Reply.ts";
import prisma from "../config/prisma.ts";

const getReplyById = async (id: number) => {
    return await prisma.reply.findUnique({
        where: {
            id,
        },
    });
};

const getReplyList = async (postId: number, page: number, size: number) => {
    const list = await prisma.reply.findMany({
        where: {
            postId,
            deletedAt: null,
        },
        orderBy: {
            id: "desc",
        },
        include: {
            user: {
                select: {
                    id: true,
                    nickName: true,
                },
            },
        },
        skip: (page - 1) * size,
        take: size,
    });

    const total = await prisma.reply.count({
        where: {
            postId,
            deletedAt: null,
        },
    });

    return {
        page,
        size,
        list,
        total,
    };
};

const createReply = async (input: ReplyCreateInput) => {
    return await prisma.reply.create({
        data: input,
    });
};

const updateReply = async (id: number, input: ReplyUpdateInput) => {
    return await prisma.reply.update({
        where: {
            id,
        },
        data: input,
    });
};

export default {
    getReplyById,
    getReplyList,
    createReply,
    updateReply,
};
