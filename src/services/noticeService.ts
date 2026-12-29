import prisma from "../config/prisma.ts";
import { NoticeCreateInput, NoticeUpdateInput } from "../generated/prisma/models/Notice.ts";

const getNoticeList = async (page: number, size: number) => {
    const list = await prisma.notice.findMany({
        where: {
            deletedAt: null,
        },
        orderBy: {
            id: "desc",
        },
        skip: (page - 1) * size,
        take: size,
    });

    const count = await prisma.notice.count({
        where: {
            deletedAt: null,
        },
    });

    return {
        page,
        size,
        total: count,
        list,
    };
};

const getNoticeById = async (id: number) => {
    return await prisma.notice.findUnique({
        where: {
            id,
            deletedAt: null,
        },
    });
};

const createNotice = async (data: NoticeCreateInput) => {
    return await prisma.notice.create({
        data,
    });
};

const updateNotice = async (id: number, data: NoticeUpdateInput) => {
    return await prisma.notice.update({
        where: {
            id,
        },
        data,
    });
};

const deleteNotice = async (id: number) => {
    return await prisma.notice.update({
        where: {
            id,
        },
        data: {
            deletedAt: new Date(),
        },
    });
};

export default {
    getNoticeList,
    getNoticeById,
    createNotice,
    updateNotice,
    deleteNotice,
};
