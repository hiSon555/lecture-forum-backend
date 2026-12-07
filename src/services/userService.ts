// userService 라는 이름의 "user" 는
// DB에서 user 테이블과 상호작용하는 일꾼이라서 userService임

import prisma from "../config/prisma.ts";
import { UserCreateInput, UserUpdateInput } from "../generated/prisma/models/User.ts";

const createUser = async (data: UserCreateInput) => {
    // user 객체를 받아서
    // DB에 쓰는 일 => prisma.해당테이블명.할일(객체) <= create()
    // prisma.user.create({
    //      data: {                     // 어떤 값을 각 칼럼에 써야되는가를 넣는 프로퍼티, 'data: data' 글자가 같아서 단축해서 쓴 거임
    //               username: "",
    //               password: "",
    //               ...
    //             }
    // })

    // 이건 백엔드 앱 안에서 일어나는 일이 아니라
    // 외부에 있는 'DB' 라는 시스템과 통신을 하는 일임
    // prisma는 '비동기함수'임
    // 그렇기에 일이 끝날 때까지 기다려줄 필요가 있음

    // fetch를 했을 땐 .then() .catch()를 붙여서 다음 다음 일을 하는 방식이었는데
    // async - await 이라는 방식으로 비동기 함수를 처리할 것임
    // 비동기 함수에는 await 키워드를 붙이고 / 그걸 감싸고 있는 부모 함수에 async를 붙여줌
    // 이리 하면 비동기 함수가 실행해서 결과가 도착될 때까지 기다림

    // async - await 을 쓰면, "성공"에 대한 내용만 작성하게 됨
    // 그렇다면 async - await 을 쓸 때, "실패"에 대한 내용은 어디에 작성해야 되느냐
    // async - await 을 하면 try - catch 로 묶어줘야 됨

    // prisma의 create 명령을 내리면
    // 그에 대한 결과는 "생성된" DB 칼럼 정보가 도착됨
    return await prisma.user.create({
        data,
    });
};

const getUserByUsername = async (username: string) => {
    // 사용하는 측에서 제공한 username을 가지고 User 정보를 검색해서 돌려줘야 함 => SELECT
    // findUnique : 유일한 칼럼값을 가지고, 1개 데이터에 대해 검색을 해올 때 사용할 수 있는 메서드
    return await prisma.user.findUnique({
        where: { username },
    });
};

const getUserById = async (id: number) => {
    return await prisma.user.findUnique({
        where: { id },
    });
};

const getUserList = async (page: number, size: number) => {
    const users = await prisma.user.findMany({
        orderBy: {
            id: "desc"
        },
        skip: (page - 1) * size,    // 지나쳐야 되는 항목 수
        take: size,                 // 가져와야 되는 항목 수
    });

    const total = await prisma.user.count();

    return {
        page,       // page와 size도 같이 넣어주는 이유는,
        size,       // 기본값이 적용될 경우, FE는 몇 페이지의 몇 개인지 모름. 그러니까 같이 넣어줌
        list: users,
        total,
    };
}


const updateUser = async (id:number, input: UserUpdateInput) => {
    return await prisma.user.update({
        data: input,
        where: { id }
    })
}

export default {
    createUser,
    getUserByUsername,
    getUserById,
    getUserList,
    updateUser,
};
