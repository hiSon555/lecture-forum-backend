import type { Response } from "express";
import { AuthRequest } from "../../middlewares/auth.ts";
import { NoticeInputType } from "../../schemas/notice/noticeSchema.ts";
import { NoticeCreateInput, NoticeUpdateInput } from "../../generated/prisma/models/Notice.ts";
import noticeService from "../../services/noticeService.ts";
import { PrismaClientKnownRequestError } from "../../generated/prisma/internal/prismaNamespace.ts";

const createNotice = async (req: AuthRequest, res: Response) => {
    try {
        const input: NoticeInputType = req.body; // req.body 안에 존재하는 내용을 input 변수에 담았고
        const data: NoticeCreateInput = input; // 그 input을 가지고, prisma.create를 할 때 넣을 데이터 타입으로 변경

        const result = await noticeService.createNotice(data);
        res.status(200).json({
            message: "공지사항 등록이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "공지사항 등록 시 서버 에러가 발생되었습니다.",
        });
    }
};

const updateNotice = async (req: AuthRequest<{ id: string }>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) return res.status(404).json({ message: "게시글 ID가 잘못되었습니다." });

        const input: NoticeInputType = req.body;
        const data: NoticeUpdateInput = input;

        const result = await noticeService.updateNotice(id, data);
        res.status(200).json({
            message: "공지사항 수정이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                return res.status(404).json({
                    message: "존재하지 않는 공지사항입니다.",
                });
            }
        }
        res.status(500).json({ message: "공지사항 수정 중 서버 오류가 발생되었습니다." });
    }
};

const deleteNotice = async (req: AuthRequest<{ id: string }>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id))
            return res.status(404).json({
                message: "공지사항 게시글 ID가 잘못되었습니다.",
            });

        const result = await noticeService.deleteNotice(id);
        res.status(200).json({
            message: "공지사항 글 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                return res.status(404).json({
                    message: "존재하지 않는 공지사항입니다.",
                });
            }
        }
        res.status(500).json({ message: "공지사항 수정 중 서버 오류가 발생되었습니다." });
    }
};

export default {
    createNotice,
    updateNotice,
    deleteNotice,
};
