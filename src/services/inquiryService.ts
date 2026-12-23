import prisma from "../config/prisma.ts";
import {
    InquiryCreateInput,
    InquiryUpdateInput,
    InquiryWhereInput,
    InquiryWhereUniqueInput,
} from "../generated/prisma/models/Inquiry.ts";

const getInquiryList = async (page: number, size: number, userId?: number) => {
    // getInquiryList라는 서비스는 사용자 측 1:1 문의 목록을 출력할 때에도 사용해야 하고 (userId가 들어왔을 때)
    //                                          ==> SELECT * FROM inquiries WHERE userId = ? AND deletedAt = null;
    //                           관리자 측 1:1 문의 목록을 출력할 때에도 사용해야 함 (userId가 안 들어왔을 때)
    //                                          ==> SELECT * FROM inquiries WHERE deletedAt = null;
    const where: InquiryWhereInput = {
        ...(userId && { userId }),
        deletedAt: null,
    };
    const list = await prisma.inquiry.findMany({
        where,
        orderBy: {
            id: "desc",
        },
        take: size,
        skip: (page - 1) * size,
        include: {
            user: {
                select: {
                    id: true,
                    nickName: true,
                },
            },
        },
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

const getInquiry = async (inquiryId: number, userId?: number) => {
    return prisma.inquiry.findUnique({
        where: {
            id: inquiryId,
            ...(userId && { userId }),
        },
        include: {
            user: {
                select: {
                    id: true,
                    nickName: true,
                },
            },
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
    });
};

export default {
    getInquiryList,
    getInquiry,
    createInquiry,
    updateInquiry,
};
