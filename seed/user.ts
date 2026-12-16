import { UserCreateInput } from "../src/generated/prisma/models/User.ts";
import userService from "../src/services/userService.ts";

// BE 프로젝트 안에서는 DB랑 통신을 진행하는 Service 계층이 존재함
// 사용자를 시딩할 때, 이 서비스 계층을 이용할 생각
// 서비스 계층에서 prisma를 불러올 때 환경설정 파일이 자동으로 불러와짐

// 이 파일 안에서, userService를 이용할 것임 <- userService는 prisma를 이용하고 있고 <- prisma 파일 안에서 이미 dotenv가 불러와져 있음

async function generateUser(count: number) {
    for (let i = 0; i < count; i++) {
        try {
            // 유니크값을 뽑고
            const unique = Math.random().toString(36).slice(-5);

            // dummyData 만들고
            const dummyData: UserCreateInput = {
                username: `user_${unique}`,
                password: "password",
                nickName: `유저_${unique}`,
                email: `user_${unique}@test.com`,
                phoneNumber: "010-0000-0000",
                gender: "MALE",
                role: "USER",
            };

            // prisma를 통한 직접 쓰기
            const result = await userService.createUser(dummyData);
            console.log(`[${i + 1}/${count}] 성공 / ${unique}`);
        } catch (err) {
            console.log(`[${i + 1}/${count}] 실패`);
        }
    }
}

generateUser(300).then(users => {})