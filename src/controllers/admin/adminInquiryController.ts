import type { Request, Response } from "express";
import inquiryService from "../../services/inquiryService.ts";
import { InquiryAnswerInputType } from "../../schemas/inquiry/inquiryAnswer.ts";
import {
    InquiryUpdateInput,
    InquiryWhereUniqueInput,
} from "../../generated/prisma/models/Inquiry.ts";
import { PrismaClientKnownRequestError } from "../../generated/prisma/internal/prismaNamespace.ts";

const getInquiryList = async (req: Request, res: Response) => {
    try {
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        const result = await inquiryService.getInquiryList(page, size);

        res.status(200).json({
            message: "1:1 문의 목록 조회가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "1:1 문의 목록 조회 시 서버 에러가 발생되었습니다.",
        });
    }
};

const getInquiry = async (req: Request<{ inquiryId: string }>, res: Response) => {
    try {
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(Number(inquiryId))) {
            return res.status(404).json({
                message: "1:1 문의 게시글이 존재하지 않습니다.",
            });
        }

        const result = await inquiryService.getInquiry(inquiryId);
        res.status(200).json({
            message: "1:1 문의 글 조회가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "1:1 문의 글 조회 시 서버 에러가 발생되었습니다.",
        });
    }
};

const InquiryAnswer = async (req: Request<{ inquiryId: string }>, res: Response) => {
    try {
        const { answer }: InquiryAnswerInputType = req.body;
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(Number(inquiryId))) {
            return res.status(404).json({
                message: "1:1 문의 글이 존재하지 않습니다.",
            });
        }

        const input: InquiryUpdateInput = {
            answer,
            answeredAt: new Date(),
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 답변 등록이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                res.status(404).json({
                    message: "답변을 등록할 1:1 문의 글이 존재하지 않습니다.",
                });
            }
        }
        res.status(500).json({
            message: "1:1 답변 등록 시 서버 에러가 발생되었습니다.",
        });
    }
};

const deleteInquiryAnswer = async (req: Request, res: Response) => {
    try {
        const { answer }: InquiryAnswerInputType = req.body;
        const inquiryId = Number(req.params.inquiryId);
        if (isNaN(Number(inquiryId))) {
            return res.status(404).json({
                message: "1:1 문의 글이 존재하지 않습니다.",
            });
        }
        const input: InquiryUpdateInput = {
            answer: null,
            answeredAt: null,
        };

        const where: InquiryWhereUniqueInput = {
            id: inquiryId,
        };

        const result = await inquiryService.updateInquiry(input, where);
        res.status(200).json({
            message: "1:1 문의 답변 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                res.status(404).json({
                    message: "답변을 삭제할 1:1 문의 글이 존재하지 않습니다.",
                });
            }
        }
        res.status(500).json({
            message: "1:1 답변 삭제 시 서버 에러가 발생되었습니다.",
        });
    }
} ;

export default {
    getInquiryList,
    getInquiry,
    InquiryAnswer,
    deleteInquiryAnswer,
};
