import { Request, Response } from "express";
import categoryService from "../../services/categoryService.ts";
import {CategoryCreateInput} from "../../generated/prisma/models/Category.ts";
import {Prisma} from "../../generated/prisma/client.ts";
import {CreateCategoryInputType} from "../../schemas/category/createCategory.ts";

const createCategory = async (req: Request, res: Response) => {
    try {
        // 사용자 확인 했고, 들어와야 되는 입력값에 대한 검증도 끝났음
        // 입력값을 DB에 쓰고, 완료 됐다는 결과만 FE에게 알려주면 끝
        const { name, status }: CreateCategoryInputType = req.body;

        // 위에 쓴 CreateCategoryInputType은
        // FE에서 지켜야 하는 입력값 모양 타입

        // 아래에 쓴 CategoryCreateInput은
        // DB에 쓰기 위해서 지켜야 하는 모양 타입

        const input: CategoryCreateInput = {name, status};
        const result = await categoryService.createCategory(input);

        res.status(201).json({
            message: "카테고리가 성공적으로 생성되었습니다.",
            data: result,
        })

    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
            if (err.code === "P2002") {
                res.status(409).json({
                    message: "이미 존재하는 카테고리 이름입니다.",
                })
                return;
            }
        }
        res.status(500).json({
            message: "카테고리 생성 중 서버 에러가 발생되었습니다.",
        })
    }
}

export default {
    createCategory
};