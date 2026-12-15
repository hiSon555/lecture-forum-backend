import { UserCreateInput } from "../src/generated/prisma/models/User.ts";
import userService from "../src/services/userService.ts";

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