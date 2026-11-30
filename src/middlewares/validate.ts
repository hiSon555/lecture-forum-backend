
// middleware,
// Express가 내부적으로 각 계층을 넘어가는데 중간에 가로채서 무언가 목적을 달성시키는 함수
// middleware의 함수는, (req, res, next) => {} 의 모양이어야 함
// req : 외부에서 들어온 내용
// res : 앞으로 외부로 내보내야 되는 박스
// next : 다음 함수로 진행하는 명령


// 이 파일에는 들어오는 값이 정상적인지 체크하는 기능을 가진 미들웨어를 작성
import { ZodType } from "zod";
import { Request, Response, NextFunction } from "express";

export const validate = (schema: ZodType) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // 실제 검증처리를 하는 코드를 여기에 작성

        // zod object에는 .safeParseAsync(검증당할데이터) 메서드 : 내가 작성한 조건에 부합하는지 확인하는 메서드, 비동기함수
       const result = await schema.safeParseAsync(req.body);

       if (!result.success) {
           // result.success가 false(실패)일 경우가 여기에서 실행됨
           // 컨트롤러로 택배를 보내는 게 아니라, 에러난 이유를 클라이언트에게 알려주고 끝내야 함
           const errorMessage = result.error.issues.map(issue => ({
               field: issue.path.join(""),
               message: issue.message,
           }));

           res.status(400).json({ message: "잘못된 입력값입니다.", error: errorMessage });
           return;
       }

       // result.success가 true(성공)의 경우가 여기에서 실행됨
       // validate 작업을 끝내고 컨트롤러로 넘어가야 되는 상황
       req.body = result.data;
       next();
    };
}


// 원래의 미들웨어 방식으로 만들었다면,

// 1번 코드
// const validate = (req, res, next) => {}

// 추가 매개변수를 받기 위해서
// 2번 코드
// const validate = (원하는 매개변수) => {
//       return (req, res, next) => {}
// }
