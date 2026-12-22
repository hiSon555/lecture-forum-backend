import prisma from "../config/prisma.ts";
import {
    InquiryCreateInput,
    InquiryUpdateInput,
    InquiryWhereInput,
    InquiryWhereUniqueInput,
} from "../generated/prisma/models/Inquiry.ts";

const getInquiryList = async (userId: number, page: number, size: number) => {
    const where: InquiryWhereInput = {
        userId,
        deletedAt: null,
    };
    const list = await prisma.inquiry.findMany({
        where,
        orderBy: {
            id: "desc",
        },
        take: size,
        skip: (page - 1) * size,
    });

    const count = await prisma.inquiry.count({
        where,
    });
    return {
        page,
        size,
        total: count,
        list,
    };
};

const getInquiry = async (userId: number, inquiryId: number) => {
    return prisma.inquiry.findUnique({
        where: {
            id: inquiryId,
            userId,
        },
    });
};

const createInquiry = async (input: InquiryCreateInput) => {
    return await prisma.inquiry.create({
        data: input,
    });
};

const updateInquiry = async (input: InquiryUpdateInput, where: InquiryWhereUniqueInput) => {
    return await prisma.inquiry.update({
        data: input,
        where,
    })
}

export default {
    getInquiryList,
    getInquiry,
    createInquiry,
    updateInquiry,
};
