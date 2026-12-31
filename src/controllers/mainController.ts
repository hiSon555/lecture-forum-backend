import type { Request, Response } from "express";
import userService from "../services/userService.ts";
import postService from "../services/postService.ts";
import inquiryService from "../services/inquiryService.ts";
import noticeService from "../services/noticeService.ts";

const getDashboard = async (req: Request, res: Response) => {
    try {
        const userResult = await userService.getUserList(1, 5);
        const postResult = await postService.getPostList(1, 5, undefined);
        const noticeResult = await noticeService.getNoticeList(1, 5);
        // 여기는 좌상단 테이블에 넣을 코드드드드드

        res.status(200).json({
            message: "대시보드 데이터를 성공적으로 불러왔습니다.",
            data: {
                userList: userResult.list,
                postList: postResult.list,
                noticeList: noticeResult.list,
            },
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "대시보드 데이터를 불러오는데 서버 에러가 발생되었습니다.",
        });
    }
};

export default {
    getDashboard,
};
