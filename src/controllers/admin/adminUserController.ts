import { Request, Response } from "express";
import { AdminCreateUserInputType } from "../../schemas/user/adminCreateUser.ts";
import { CreateUserInputType } from "../../schemas/user/createUser.ts";
import passwordUtility from "../../utils/password/passorodUtility.ts";
import userService from "../../services/userService.ts";
import { Prisma } from "../../generated/prisma/client.ts";
import { UserUpdateInput } from "../../generated/prisma/models/User.ts";
import { AdminUpdateUserInputType } from "../../schemas/user/adminUpdateUser.ts";

const getUserList = async (req: Request, res: Response) => {
    try {
        // 쿼리 스트링으로 들어온 값을 꺼내서 '검증'
        // 쿼리 스트링은 req.query
        const page = Number(req.query.page) || 1; // 입력값이 잘못됐거나 없는 경우, 기본값인 1로 처리함
        const size = Number(req.query.size) || 20;

        //서비스에게 요청
        const result = await userService.getUserList(page, size);

        // 뱉어줌
        res.status(200).json({
            message: "유저 목록을 성공적으로 불러왔습니다.",
            data: result,
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "유저 목록을 불러오는 중 오류가 발생하였습니다."
        });
    }
};

const getUserById = async (req: Request<{ id: string}>, res: Response) => {
    try {
        // id를 읽어서
        const id = Number(req.params.id);
        if (isNaN(id)) {
            throw new Error("유효하지 않은 사용자 ID 입니다.");
        }
        // 서비스에게 내용을 달라고 요청
        const result = await userService.getUserById(id);
        if (!result) {
            throw new Error("USER_NOT_FOUND");
        }

        // 그걸 FE에게 전달
        res.status(200).json({
            message: "사용자 정보 조회가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof Error && err.message === "USER_NOT_FOUND") {
            res.status(400).json({ message: "사용자를 찾을 수 없습니다." });
            return;
        }
        res.status(500).json({
            message: "사용자 조회에 실패했습니다."
        });
    }
};

const createUser = async (req: Request, res: Response) => {
    try {
        // body에서 들어온 내용을 분해
        const { password, ...input }: AdminCreateUserInputType = req.body;

        // 서비스(prisma)에게 전달할 내용으로 재조립
        const newUser: CreateUserInputType = {
            ...input,
            password: await passwordUtility.hashPassword(password),
        };

        const result = await userService.createUser(newUser);
        res.status(201).json({
            message: "사용자 등록이 완료 되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
            // Prisma error 객체 내부에 code 항목 값이 "P2002"인 것은
            // 중복값이 있을 때의 에러코드임
            if (err.code === "P2002") {
                const errorMessage = err.message;

                if (errorMessage.includes("username")) {
                    res.status(409).json({ message: "이미 사용 중인 아이디입니다." });
                }
                if (errorMessage.includes("nickName")) {
                    res.status(409).json({ message: "이미 사용 중인 닉네임입니다." });
                }
                if (errorMessage.includes("email")) {
                    res.status(409).json({ message: "이미 사용 중인 이메일입니다." });
                }
            }
        }

        console.log(err);
        res.status(500).json({ message: "유저 생성 중 오류가 발생되었습니다." });
    }
};

const updateUser = async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            throw new Error("유효하지 않은 사용자 ID 입니다.");
        }
        // 들어온 req.body 의 내용을 분해

        const { password, ...data }: AdminUpdateUserInputType = req.body;

        // prisma에게 전달할 내용을 재조립
        const input: UserUpdateInput = { ...data };
        // prisma에게 업데이트를 할 내용을 작성할 때 해당 항목이 없어야 됨
        // 업데이트할 데이터에 null이 포함되면, prisma는 DB의 값을 null로 바꿔버림 => 있던 값을 없애버림

        if (password) {
            input.password = await passwordUtility.hashPassword(password);
        }
        // prisma 요청
        const result = await userService.updateUser(id, input);

        // 프론트에게 res 전달
        res.status(200).json({
            message: "사용자 정보 변경이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
            // Prisma error 객체 내부에 code 항목 값이 "P2002"인 것은
            // 중복값이 있을 때의 에러코드임
            if (err.code === "P2002") {
                const errorMessage = err.message;

                if (errorMessage.includes("nickName")) {
                    res.status(409).json({ message: "이미 사용 중인 닉네임입니다." });
                }
                if (errorMessage.includes("email")) {
                    res.status(409).json({ message: "이미 사용 중인 이메일입니다." });
                }
            } else if (err.code === "P2025") {
                res.status(404).json({ message: "변경할 대상 사용자가 존재하지 않습니다." });
            }
        }

        console.log(err);
        res.status(500).json({ message: "유저 변경 중 오류가 발생되었습니다." });
    }
};

const deleteUser = async (req: Request<{ id: string }>, res: Response) => {
    try {
        // id를 꺼내서
        const id = req.params.id;
        if (!id) {
            throw new Error("NOT_FOUND_USER");
        }
        const parseId = Number(id);
        if (isNaN(parseId)) {
            throw new Error("NOT_FOUND_USER");
        }

        // prisma에게 이 id 유저 deletedAt에 지금 시간 기록해줘
        const input: UserUpdateInput = { deletedAt: new Date() };
        const result = await userService.updateUser(parseId, input);

        res.status(201).json({
            message: "사용자 삭제가 완료 되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof Error && err.message === "NOT_FOUND_USER") {
            res.status(404).json({
                message: "사용자를 찾을 수 없습니다.",
            });
        }
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
            if (err.code === "P2025") {
                res.status(404).json({ message: "변경할 대상 사용자가 존재하지 않습니다." });
                return;
            }
        }
        res.status(500).json({ message: "사용자 삭제 중 서버 오류가 발생되었습니다." });
    }
};

export default {
    getUserList,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
};
