import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.ts";
import { ReplyInputType } from "../schemas/reply/replySchema.ts";
import { ReplyCreateInput, ReplyUpdateInput } from "../generated/prisma/models/Reply.ts";
import replyService from "../services/replyService.ts";
import { PrismaClientKnownRequestError } from "../generated/prisma/internal/prismaNamespace.ts";

const getReplyList = async (req: Request<{ postId: string }>, res: Response) => {
    try {
        const postId = Number(req.params.postId);
        if (isNaN(postId)) {
            res.status(400).json({
                message: "댓글을 작성할 글이 존재하지 않습니다.",
            });
            return;
        }
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        const result = await replyService.getReplyList(postId, page, size);

        res.status(200).json({
            message: "댓글 목록을 성공적으로 불러왔습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "댓글 목록을 불러오는데 서버 오류가 발생되었습니다.",
        });
    }
};

const createReply = async (req: AuthRequest<{ postId: string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        const { postId } = req.params;
        const parsePostId = Number(postId);
        if (isNaN(parsePostId)) {
            res.status(400).json({
                message: "댓글을 작성할 글이 존재하지 않습니다.",
            });
            return;
        }

        const { content }: ReplyInputType = req.body;

        const input: ReplyCreateInput = {
            content,
            post: { connect: { id: parsePostId } },
            user: { connect: { id: user.id } },
        };

        // DB에 쓰기 요청 => 사용자ID, 글ID, content
        const result = await replyService.createReply(input);

        res.status(200).json({
            message: "댓글 등록이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                res.status(404).json({
                    message: "존재하지 않는 게시물입니다.",
                });
                return;
            }
        }
        res.status(500).json({
            message: "댓글 등록 중 서버 에러가 발생되었습니다.",
        });
    }
};

const updateReply = async (req: AuthRequest<{ replyId: string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        const replyId = Number(req.params.replyId);
        if (isNaN(replyId)) {
            res.status(400).json({
                message: "수정하려는 댓글을 확인할 수 없습니다.",
            });
            return;
        }

        const { content }: ReplyInputType = req.body;

        // 지금 수정하려고 하는 replyId의 댓글이 userId 사람이 쓴 게 맞는지 체크
        const prev = await replyService.getReplyById(replyId);
        if (!prev) {
            res.status(404).json({
                message: "수정하려는 댓글을 확인할 수 없습니다.",
            });
            return;
        }

        if (prev.userId !== user.id) {
            res.status(403).json({
                message: "댓글 수정에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        const input: ReplyUpdateInput = {
            content,
        };

        const result = await replyService.updateReply(replyId, input);

        res.status(200).json({
            message: "댓글 수정이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "댓글 수정 중 서버에러가 발생되었습니다.",
        });
    }
};

const deleteReply = async (req: AuthRequest<{ replyId: string }>, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        const replyId = Number(req.params.replyId);
        if (isNaN(replyId)) {
            res.status(400).json({
                message: "삭제하려는 댓글을 확인할 수 없습니다.",
            });
            return;
        }

        const prev = await replyService.getReplyById(replyId);
        if (!prev) {
            res.status(404).json({
                message: "삭제하려는 댓글을 확인할 수 없습니다.",
            });
            return;
        }

        if (prev.userId !== user.id) {
            res.status(403).json({
                message: "댓글 삭제에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        const input: ReplyUpdateInput = {
            deletedAt: new Date(),
        };

        const result = await replyService.updateReply(replyId, input);

        res.status(200).json({
            message: "댓글 삭제가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "게시글 삭제 중 서버 에러가 발생하였습니다.",
        });
    }
};

export default {
    getReplyList,
    createReply,
    updateReply,
    deleteReply,
};
