import { Response } from "express";
import { CreatePostInputType } from "../schemas/post/createPost.ts";
import { AuthRequest } from "../middlewares/auth.ts";
import { PostCreateInput } from "../generated/prisma/models/Post.ts";
import postService from "../services/postService.ts";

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

export default {
    createPost,
};
