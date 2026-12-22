import { type Request, type Response } from "express";
import { Prisma } from "../generated/prisma/client.ts";
import userService from "../services/userService.ts";
import { UserCreateInput, UserUpdateInput } from "../generated/prisma/models/User.ts";
import passwordUtility from "../utils/password/passorodUtility.ts";
import { CreateUserInputType } from "../schemas/user/createUser.ts";
import jwtUtility from "../utils/jwt/jwtUtility.ts";
import { LoginInputType } from "../schemas/user/login.ts";
import { AuthRequest } from "../middlewares/auth.ts";
import { UpdateUserInputType } from "../schemas/user/updateUserSchema.ts";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { UpdatePasswordInputType } from "../schemas/user/updatePassword.ts";

// userController 라는 이름의 "user"는
// 경로 상에서 /user로 시작되는 요청이 들어오게 되는 곳이라서 userController임

// 컨트롤러(일꾼)은 (req: Request, res: Response) => {} 모양으로 정해져 있음
// Request와 Response는 내장타입이 아니라, express에서 가져온 타입이어야 함
// 컨트롤러는 첫 번째 매개변수인 req 자리에는 프론트엔드에서 보내온 편지 자체가 들어옴
//           두 번째 매개변수인 res 자리에는 앞으로 내보내야 하는 빈 택배상자가 들어옴

// 컨트롤러 계층은 프로그램 내부에서 데이터를 조작하는 1차 일꾼

const getMe = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                message: "로그인이 필요한 서비스입니다.",
            });
        }

        const userId = user.id;

        const result = await userService.getUserById(userId);
        res.status(200).json({
            message: "사용자 정보 조회가 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        res.status(500).json({
            message: "사용자 정보 조회가 실패되었습니다.",
        });
    }
};

const createUser = async (req: Request, res: Response) => {
    // 1. 프론트엔드에서 보내온 정보를 편지에서 읽고
    try {
        const { username, password, nickName, email, phoneNumber, gender } = req.body;

        // 2. 그 정보가 옳은지 판단하고
        // 2-1. 안 맞으면 처리가 안 됐다는 내용으로 택배를 보내고
        const validateUser: CreateUserInputType = {
            username: username,
            password: password,
            nickName: nickName,
            email: email,
            phoneNumber: phoneNumber,
            gender: gender,
        };

        //                이미 User 테이블에 등록된 '사용자'라는 뜻을 담은 데이터 덩어리가 아니라
        // 3-0. DB에 보내줄, 'User 테이블에 추가"할" 데이터'를 만들어줌
        const newUser: UserCreateInput = {
            ...validateUser,
            password: await passwordUtility.hashPassword(password),
        };

        // 3-1, DB에게 newUser 내용을 저장하도록 요청
        //      DB와 통신을 하는 일을 할 service도, 내부에서 일이 끝날 때까지 기다려야 함

        // 위에서 이미 password라는 이름의 변수를 쓰고 있음
        // 구조분해할당을 하려고 하는데 -> 그래서 객체 안의 key 이름을 변수명으로 써서 구조분해할당을 해야 되는데
        //                              이미 쓰고 있는 상황이라 불가능함
        //                              '이름을 바꿔서 쓰겠다'라고 password: 변수명 을 쓸 수 있음
        const { password: _, ...etc } = await userService.createUser(newUser);

        // 4. 회원 가입이 됐다는 내용으로 택배를 보내고
        // 여기서부터는 응답(Response) 처리
        // res라는, 앞으로 응답에 나갈 박스에
        // result 결과를 json으로 가공하여 넣음

        res.status(201).json(etc);
    } catch (error) {
        // try를 실행할 때 어디서든지 에러날 경우, catch 절이 실행이 됨

        // 프리즈마에서 발생된 에러인지 내로잉
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            // Prisma error 객체 내부에 code 항목 값이 "P2002"인 것은
            // 중복값이 있을 때의 에러코드임
            if (error.code === "P2002") {
                const errorMessage = error.message;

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

        console.log(error);
        res.status(500).json({ message: "유저 생성 중 오류가 발생되었습니다." });
    }
};

const login = async (req: Request, res: Response) => {
    try {
        // login이라는 기능은,
        // 들어온 비밀번호 값과 데이터베이스에서 조회하여 가져온 비밀번호 값을 비교하는 일
        const { username, password }: LoginInputType = req.body;

        const user = await userService.getUserByUsername(username);
        if (!user || user.deletedAt) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const isValid = await passwordUtility.verifyPassword(password, user.password); // 비밀번호 검증해서 맞으면 t, 틀리면 f
        if (!isValid) {
            throw new Error("INVALID_CREDENTIALS");
        }

        // 사용자 확인은 끝났고, 로그인 처리를 진행

        // 로그인 -> 이 사람은 "사용자"가 맞으니까, 내 안에서 통용될 수 있는 신분증을 발급해주는 일
        // 인터넷에서 '통신'을 한다는 건, 지속적으로 유지되는 통신이 아니라, 원하는 내용만 보내주고 끊어지는 통신을 함
        // 통신이 지속적으로 유지되는 "전화 통화"방식이 아니라, 한 번 보내고 끝나는 '편지' 방식을 취함
        // 그렇기에 매 번 요청을 보낼 때마다 사용자에 대한 확인이 필요함 <- 간소화를 위해 '로그인'이 필요한 것

        // 신분증은 위조가 불가능해야 하고, 위조가 불가능하도록 장치를 해두어야 하는데,
        // 위조 불가한 신분증을 만들어내기 위한 패키지 : jsonwebtoken (jwt)

        const token = jwtUtility.generateToken(user.id);

        // user 변수 안에 있는 내용 중 deletedAt 과 password는 제외하고 나머지만 safeUserInfo에 저장
        const { deletedAt, password: _, ...safeUserInfo } = user;

        res.status(200).json({
            user: safeUserInfo,
            token,
        });
    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "INVALID_CREDENTIALS") {
                res.status(401).json({ message: "아이디 또는 비밀번호가 일치하지 않습니다." });
                return;
            }
        }

        console.log(err);
        res.status(500).json({ message: "로그인 처리 중 서버 에러가 발생했습니다." });
    }
};

const updateUser = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(403).json({
                message: "로그인이 필요한 서비스입니다.",
            });
        }
        const userId = user.id;
        const prev: UpdateUserInputType = req.body;

        const input: UserUpdateInput = prev;

        const result = await userService.updateUser(userId, input);
        res.status(200).json({
            message: "회원정보 수정이 완료되었습니다.",
            data: result,
        });
    } catch (err) {
        if (err instanceof PrismaClientKnownRequestError) {
            if (err.code === "P2002") {
                const errorMessage = err.message;

                if (errorMessage.includes("nickName")) {
                    res.status(409).json({ message: "이미 사용 중인 닉네임입니다." });
                }
                if (errorMessage.includes("email")) {
                    res.status(409).json({ message: "이미 사용 중인 이메일입니다." });
                }
            }
            if (err.code === "P2025") {
                return res.status(404).json({ message: "사용자를 찾을 수 없습니다." });
            }
        }
        console.log(err);
        res.status(500).json({ message: "사용자 정보 수정이 실패되었습니다." });
    }
};

const updatePassword = async (req: AuthRequest, res: Response) => {
    try {
        const loginUser = req.user;
        if (!loginUser) {
            return res.status(403).json({
                message: "로그인이 필요한 서비스입니다.",
            });
        }
        const userId = loginUser.id;

        const { prevPassword, nextPassword }: UpdatePasswordInputType = req.body;
        // 1. prevPassword를 꺼내서 지금 현재 비밀번호가 맞는지 검사

        const user = await userService.getUserById(userId);
        if (!user || user.deletedAt) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const isValid = await passwordUtility.verifyPassword(prevPassword, user.password); // 비밀번호 검증해서 맞으면 t, 틀리면 f
        if (!isValid) {
            throw new Error("INVALID_CREDENTIALS");
        }
        // 2. nextPassword를 가지고 암호화해서
        const data: UserUpdateInput = {
            password: await passwordUtility.hashPassword(nextPassword),
        };

        // 3. 서비스에 전달
        const result = await userService.updateUser(userId, data);
        const { password, ...send } = result;
        res.status(200).json({
            message: "비밀번호 수정이 완료되었습니다.",
            data: send,
        });
    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "INVALID_CREDENTIALS") {
                res.status(401).json({
                    message: "사용자 정보 변경 권한이 존재하지 않습니다.",
                });
            }
        }
        console.log(err);
        res.status(500).json({
            message: "사용자 비밀번호 변경 작업 중 서버 오류가 발생되었습니다.",
        });
    }
};

export default {
    getMe,
    createUser,
    updateUser,
    updatePassword,
    login,
};
