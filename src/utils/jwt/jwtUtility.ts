import jwt, { JwtPayload } from "jsonwebtoken";

// jsonwebtoken 이라는 패키지를 통해 '양뱡향 암호화'를 진행
// 신분증이라는 건, 내가 받아서 그 사람이 누구인지를 알기 위해 암호화를 풀어낼 필요가 있음

// 암호화를 풀어내는 복호화는 아무나 할 수 있으면 안 됨 => 나만 아는 열쇠를 만듦
// 나만 아는 열쇠 값(string)을 환경변수에 저장해 관리

const SECRET_KEY = process.env.SECRET_KEY || "";

// styled-components는 'DefaultTheme' 라는 타입을 만들어주고, 사용할 때 이 타입을 재지정해서 써라
// 라고 했기에 styled.d.ts 로 재지정하여 사용했었고
// jsonwebtoken 은 신분증의 기본 형태 타입(JwtPayload)을 제공해주고
// 이 안에 무슨 내용이 담길지는 직접 덧붙여서 써라
// 라고 했기에 d.ts 방식이 아니라, extends(상속)해서 내 프로젝트만의 타입을 만들어서 사용해야 함

// 암호화된 걸 풀면 이런 모양이 될 거야 라는 타입을 새로 만들어야 함
interface DecodedToken extends JwtPayload {
    id: number;
}

// 신분증 생성
const generateToken = (userID: number) => {
    // jwt.sign(신분증에들어갈정보, 열쇠, 옵션) : 신분증을 만들기 위해, 암호화하는 메서드, 리턴값은 string
    // 신분증에 많은 애용을 담을 필요는 없음. 자료는 DB에 다 있기에 조회할 수 있는 최소 정보만 담아줘도 됨
    return jwt.sign(
        { id: userID },
        SECRET_KEY,
        {
            expiresIn: "1d",
        }, // 이 신분증이 발급 시간으로부터 하루동안만 유효하도록 제한 }
    );
};

// 신분증 복호화
const verifyToken = (token: string) => {
    // jwt.verify(토큰, 열쇠) : 암호회된 토큰(신분증)을 복호화하는 메서드. 리턴값은 JwtPayload = {}
    // 어떠한 값에 'as' 키워드를 붙일 수 있는데, 이는 "강제 형변환"을 일으킴

    // jwt.verify를 시켜서 암호화된 값을 풀어낼 건데, 그건 jsonwebtoken이 정해둔 신분증 타입 (JwtPayload)로 나옴
    // 그걸 우리가 정한 (DecodeToken)이라는 타입으로 강제 현변환한 결과를 리턴
    return jwt.verify(token, SECRET_KEY) as DecodedToken;
};

export default {
    generateToken,
    verifyToken,
};
