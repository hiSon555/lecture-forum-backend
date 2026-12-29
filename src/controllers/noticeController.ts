import type { Request, Response } from "express";
import noticeService from "../services/noticeService.ts";
import { PostUpdateInput } from "../generated/prisma/models/Post.ts";
import { NoticeUpdateInput } from "../generated/prisma/models/Notice.ts";

const getNoticeList = async (req: Request, res: Response) => {
    try {
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        const result = await noticeService.getNoticeList(page, size);
        res.status(200).json({
            message: "공지사항 게시글을 성공적으로 불러왔습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "공지사항 목록 조회 중 서버 에러가 발생되었습니다.",
        });
    }
};

const getNoticeById = async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id))
            return res.status(404).json({ message: "조회할 공지사항 ID가 잘못되었습니다." });

        const notice = await noticeService.getNoticeById(id);
        if (!notice) return res.status(404).json({ message: "공지사항을 찾을 수 없습니다." });

        const input: NoticeUpdateInput = {
            views: notice.views + 1,
        };

        const result = await noticeService.updateNotice(id, input);
        res.status(200).json({
            message: "공지사항 게시글을 성공적으로 불러왔습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "공지사항 게시글을 불러오는데 서버 에러가 발생되었습니다.",
        });
    }
};

export default {
    getNoticeList,
    getNoticeById,
};
