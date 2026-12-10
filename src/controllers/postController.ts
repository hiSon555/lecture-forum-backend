import { Response } from "express";
import { CreatePostInputType } from "../schemas/post/createPost.ts";
import { AuthRequest } from "../middlewares/auth.ts";
import { PostCreateInput, PostUpdateInput } from "../generated/prisma/models/Post.ts";
import postService from "../services/postService.ts";
import { UpdatePostInputType } from "../schemas/post/updatePost.ts";

const getPostList = async (req: AuthRequest, res: Response) => {
    try {
        const rawCategoryId = req.query.categoryId;
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 20;

        let categoryId: number | undefined = undefined;

        if (rawCategoryId !== undefined) {
            const parseCategoryId = Number(rawCategoryId);
            if (isNaN(parseCategoryId)) {
                res.status(400).json({
                    message: "유효하지 않은 카테고리 ID입니다.",
                });
                return;
            }
            categoryId = parseCategoryId;
        }
        const result = await postService.getPostList(categoryId, page, size);

        res.status(200).json({
            message: "게시글 목록을 성공적으로 불러왔습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "서버 에러가 발생되었습니다.",
        });
    }
};

const getPostById = async (req: AuthRequest, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).send({
                message: "유효하지 않은 게시글 ID 입니다.",
            });
            return;
        }

        // 현재 게시글의 views를 알아야, +1한 값을 업데이트할 수 있음
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "조회하려는 게시글이 존재하지 않습니다.",
            });
            return;
        }
        const input: PostUpdateInput = {
            views: post.views + 1,
        };
        const result = await postService.updatePost(id, input);

        res.status(200).json({
            message: "게시글을 성공적으로 불러왔습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "게시글 조회 시 서버 오류가 발생하였습니다.",
        });
    }
};

const createPost = async (req: AuthRequest, res: Response) => {
    try {
        // req.body 에서 내용을 꺼내서
        const { categoryId, title, content, option1Text, option2Text }: CreatePostInputType =
            req.body;
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }

        // 서비스에게 전달할 DB에 적을 내용을 재조립함

        // 외부에서 전달받은 option1Text, option2Text는 undefined일 수도 있음
        // 재조립 중인 postData는 DB에 쓸 내용 + undefined는 jS 전용 타입임
        // 그렇기에 값이 없다면(undefined), null(DB에는 null만 있음)로 바꿔달라
        const postData: PostCreateInput = {
            title,
            content,
            option1Text: option1Text ?? null,
            option2Text: option2Text ?? null,
            // 어떤 사용자가 이 글을 작성하려고 하는 건지, 어떤 카테고리에 이 글을 작성하려고 하는 건지
            user: { connect: { id: user.id } },
            category: { connect: { id: categoryId } },
        };

        // 서비스에게 요청
        const result = await postService.createPost(postData);

        res.status(201).json({
            message: "게시글이 성공적으로 작성되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "게시글 작성 중 서버 오류가 발생되었습니다.",
        });
    }
};

const updatePost = async (req: AuthRequest, res: Response) => {
    try {
        // 글 번호 꺼내고
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "게시글 번호가 잘못 입력되었습니다.",
            });
            return;
        }
        // 사용자 정보 꺼내고
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        // 글 정보를 가져오고
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "삭제할 게시글이 존재하지 않습니다.",
            });
            return;
        }
        // 글쓴이가 맞는지 체크
        if (post.userId === user.id) {
            res.status(403).json({
                message: "게시글 삭제에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        // req.body 에서 입력값 꺼내고
        const { title, content, option1Text, option2Text }: UpdatePostInputType = req.body;

        // 서비스에게 보낼 update 재조립
        const input: PostUpdateInput = {
            title,
            content,
            option1Text: option1Text ?? null,
            option2Text: option2Text ?? null,
        };

        // 서비스에게 보내고
        const result = await postService.updatePost(id, input);

        res.status(200).json({
            message: "게시글 삭제가 성공되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "게시글 삭제 중 서버 에러가 발생하였습니다.",
        });
    }
};

const deletePost = async (req: AuthRequest, res: Response) => {
    try {
        // 글 번호 꺼내고
        const id = Number(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({
                message: "게시글 번호가 잘못 입력되었습니다.",
            });
            return;
        }
        // 사용자 정보 꺼내고
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
            return;
        }
        // 글 정보를 가져오고
        const post = await postService.getPostById(id);
        if (!post) {
            res.status(404).json({
                message: "수정하려는 게시글이 존재하지 않습니다.",
            });
            return;
        }
        // 글쓴이가 맞는지 체크
        if (post.userId === user.id) {
            res.status(403).json({
                message: "게시글 수정에 대한 권한이 존재하지 않습니다.",
            });
            return;
        }

        // 서비스에게 보낼 delete 갱신
        const input: PostUpdateInput = {
            deletedAt: new Date(),
        };

        // 서비스에게 보내고
        const result = await postService.updatePost(id, input);

        res.status(200).json({
            message: "게시글 수정이 성공되었습니다.",
            data: result,
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "게시글 수정 중 서버 에러가 발생하였습니다.",
        });
    }
};

export default {
    getPostList,
    getPostById,
    createPost,
    updatePost,
    deletePost,
};
