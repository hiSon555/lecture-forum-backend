// 사용자 권한 검증 미들웨어
// (req: Request, res: Response, next: NextFunction) => {}
// req : 외부에서 들어온 정보가 담겨있는 박스
// res : 외부로 나갈 정보를 담을 박스
// next : 다음 기능(보통 컨트롤러)으로 넘겨줄 수 있는 메서드

// 이 middleware 파일에서 원하는 내용을 담기 위해 request 박스를 수정할 것임
// 그런데, Express에서 middleware를 만들려면 (req: Request, res, next) => {} 모양이 고정이라며?
// Request 타입(모양)은 수정해줄 필요가 있음  => 이럴 때 '상속'이 필요함

// 부모 인터페이스를 상속받은 자식 인터페이스는 부모의 자리를 대신할 수 있음
import { NextFunction, Request, Response } from "express";
import * as core from "express-serve-static-core";
import { RoleType, User } from "../generated/prisma/client.ts";
import jwtUtility from "../utils/jwt/jwtUtility.ts";
import userService from "../services/userService.ts";
import jwt from "jsonwebtoken";

// Request를 상속 시키기 위해 @types/express-serve-static-core 라는 보조 패키지를 devDependencies에 설치하고
// <> (제네릭)을 붙여줄 필요가 있음
export interface AuthRequest<
    P = core.ParamsDictionary,
    ResBody = any,
    ReqBody = any,
    ReqQuery = core.Query,
    Locals extends Record<string, any> = Record<string, any>,
> extends Request<P, ResBody, ReqBody, ReqQuery, Locals> {
    user?: User;
}

// Router에서 Controller로 보내기 전,
// 지금 요청을 해오는 사용자가 누구인지 판별해서 req 박스에 담는 일을 하는 미들웨어
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        // 1. 요청자는 편지봉투(header)에 신분증 token를 꺼내서, 이게 있으면 복호화를 통해 { id: ? }
        // 신분증 정보는 HTTP 메세지 중 header 부분에 'Authorization' 이라는 키에 담도록 약속되어져 있음
        // express는 자동으로 'Authorization' 키에 존재하는 값을 authorization 프로퍼티에 담도록 되어 있음
        const authHeader = req.headers.authorization;

        // 2. HTTP 통신에서는 Authorization 키 안에 'Bearer 토큰내용'을 담도록 약속되어져 있음
        // 그 앞을 떼고 '토큰' 부분만 우리가 사용을 해야 함 => startsWith(문자열) 메서드를 사용해서 확인
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            // 헤더 로그인 정보가 없거나, 있어도 잘못된 내용으로 도착되었을 경우
            res.status(401).json({ message: "로그인이 필요한 서비스입니다. (토큰 없음)" });
            return;
        }
        // ['Bearer', '토큰내용']
        const token = authHeader.split(" ")[1];

        if (!token) {
            res.status(401).json({ message: "토큰이 비었거나 형식이 올바르지 않습니다." });
            return;
        }

        // 3. 복호화 (변환작업 encode, 거꾸로 일 decode)
        const decoded = jwtUtility.verifyToken(token); // decoded 변수 안엔 { id: ? }

        // 4. DB에서 id값으로 검색 -> 일치하는 정보가 있다면 user 한 줄을 반환
        const user = await userService.getUserById(decoded.id);
        if (!user || user.deletedAt) {
            res.status(401).json({
                message: "유효하지 않은 사용자이거나 탈퇴한 계정입니다.",
            });
            return;
        }

        // 5. 있으면, req박스에 user 저장
        req.user = user;

        next();
    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
            res.status(401).json({ message: "토큰이 만료되었습니다. 다시 로그인해주세요."});
            return;
        }
        if (err instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                message: "유효하지 않은 토큰 형식입니다. 다시 로그인해주세요." // 토큰이 안 풀림 => 내 코드가 아님
            });
            return;
        }
        res.status(500).json({ message: "인증 처리중 서버 에러가 발생되었습니다." })
        return;
    }
};

// 관리자인지를 확인하는 미들웨어 <- authenticate의 바로 다음에 나와야 되는 녀석
export const requiredAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
        res.status(401).json({ message: "인증 정보가 없습니다. 먼저 로그인 해주세요."})
        return;
    }
    if (req.user.role !== RoleType.ADMIN) {
        res.status(403).json({ message: "해당 기능에 접근할 수 있는 관리자 권한이 없습니다."});
        return;
    }
    next();
}


// 사용자인지를 확인하는 미들웨어