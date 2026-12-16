// 게시글 시딩 프로그램을 구성할 때에는

import categoryService from "../src/services/categoryService.ts";
import userService from "../src/services/userService.ts";
import postService from "../src/services/postService.ts";
import prisma from "../src/config/prisma.ts";

const mockPostList = [
    {
        title: "탕수육 먹을 때 소스는?",
        option1Text: "처먹어라",
        option2Text: "돌았나",
    },
    {
        title: "얼죽아?",
        option1Text: "얼죽아",
        option2Text: "따아",
    },
    {
        title: "붕어빵 어디부터 먹지?",
        option1Text: "머리",
        option2Text: "꼬리",
    },
    {
        title: "평생 하나만 먹는 다면?",
        option1Text: "한식",
        option2Text: "양식",
    },
];

async function seedPosts(count: number) {
    try {
        // 1. 카테고리 정보를 불러와야 함
        const categories = await categoryService.getCategoryList();
        if (categories.length === 0) {
            console.log("활성화된 카테고리가 없습니다. 시딩을 종료합니다.");
            return;
        }

        // 2. 사용자 정보를 불러와야 함
        const { list: users } = await userService.getUserList(1, 30000);
        if (users.length === 0) {
            console.log("작성자로 지정할 사용자가 없습니다. 시딩을 종료합니다.");
            return;
        }

        // 3. 게시글을 등록
        
        // 카테고리 배열 안에 있는 요소를 순회해가면서, 게시글 등록 요청을 해야함
        // categories.map(() => {})         => 가공을 하여 새로운 배열을 만드는 일 (x 이럴 필요없음)
        // for (let i = 0; i < categories.length; i++) {
        //     categories에 존재하는 요소 수만큼 반복해라
        // }
        
        // forof는 배열이 존재할 때 그 배열 안의 요소 갯수만큼 순회시키고,
        // 코드 블록 안에서 해당 요소의 값을 사용해야 할 때 유용함
        // for (const 지금 순회하고 있는 요소에 붙일 이름)
        for (const category of categories) {
            for (let i = 0; i < count; i++) {
                const topic = mockPostList[Math.floor(Math.random() * mockPostList.length)];
                if (!topic) {
                    return;
                }

                const user = users[Math.floor(Math.random() * users.length)];
                if (!user) {
                    return;
                }

                const dummyData = {
                    title: topic.title,
                    content: "이 게시글은 시스템 검증을 위해 생성된 자동화 테스트 글입니다.",
                    option1Text: topic.option1Text,
                    option2Text: topic.option2Text,
                    category: { connect: {id: category.id }},
                    user: { connect: {id: user.id }},
                };

                try {
                    await postService.createPost(dummyData);
                    console.error(`[${i + 1}/${count}] 카테고리ID(${category.id}) 생성 성공`);

                } catch (err) {
                    console.error(`[${i + 1}/${count}] 카테고리ID(${category.id}) 생성 실패`);
                }
            }
        }

    } catch (err) {
        console.log("시딩 작업 중 오류 발생");
    } finally {
        // DB 연결을 끊어내는 메서드
        // express로 만든 BE 프로그램은 켜져있는 동안 DB 연결이 끊어지지 않음
        await prisma.$disconnect();
    }

}

// 4. 합쳐서 실행하는 함수
seedPosts(50).then()
