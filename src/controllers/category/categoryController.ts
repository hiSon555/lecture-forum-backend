import { Request, Response } from "express";
import categoryService from "../../services/categoryService.ts";
import { CategoryState } from "../../generated/prisma/enums.ts";

const getCategoryList = async (req: Request, res: Response) => {
    try {
        // 서비스에게 status가 ACTIVE인 목록만 달라고 요청
        const result = await categoryService.getCategoryList(CategoryState.ACTIVE);
        res.status(200).json({
            message: "카테고리 목록을 성공적으로 불러왔습니다.",
            data: result
            });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "카테고리 목록 조회 중 서버 에러가 발생되었습니다"
        })
    }
}

export default {
    getCategoryList,
};