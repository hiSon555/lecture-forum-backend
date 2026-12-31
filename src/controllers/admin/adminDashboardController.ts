import type { Request, Response } from "express";
import userService from "../../services/userService.ts";
import postService from "../../services/postService.ts";
import inquiryService from "../../services/inquiryService.ts";

const getDashboardAdmin = async (req: Request, res: Response) => {
    try {
        // userService에서 첫 페이지, 5개 사용자 불러오기
        // postService에서 첫 페이지, 5개 게시물 불러오기
        // inquiryService에서 첫 페이지, 5개 게시물 불러오기
        const userResult = await userService.getUserList(1, 5);
        const postResult = await postService.getPostList(1, 5, undefined);
        const inquiryResult = await inquiryService.getInquiryList(1, 5);

        res.status(200).json({
            message: "대시보드 데이터를 성공적으로 불러왔습니다.",
            data: {
                userList: userResult.list,
                postList: postResult.list,
                inquiryList: inquiryResult.list,
            }
        });

        // res.json에 저 3개 집어넣기
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "대시보드 데이터를 불러오는데 서버 에러가 발생되었습니다.",
        });
    }
};

export default {
    getDashboardAdmin,
};
