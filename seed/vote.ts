// 모든 글에 대해서 / 임의의 사용자가 / 투표를 1번이나 2번에 랜덤으로 / 등록하게 하는 시딩 작업

import postService from "../src/services/postService.ts";
import userService from "../src/services/userService.ts";
import prisma from "../src/config/prisma.ts";
import { VoteCreateInput } from "../src/generated/prisma/models/Vote.ts";
import voteServices from "../src/services/voteServices.ts";
import { User } from "../src/generated/prisma/client.ts";

async function seedVotes(count: number) {
    try {

        const { list: posts } = await postService.getPostList(undefined, 1, 30000);
        if (posts.length === 0) {
            console.log("언디파인드 포스트, 시딩x");
            return;
        }


        const { list: users } = await userService.getUserList(1, 30000);
        if (users.length === 0) {
            console.log("언디파인드 유저, 시딩x");
            return;
        }

        for (const postsList of posts) {  // 포스트를 기준으로 순회 (포스트1 ~ 포스트 xxx)
            // for (let i = 0; i < count; i++) {

                // 앞의 것에 대해 * 한 글에 1명이 투표하는 기능
                const user = users[Math.floor(Math.random() * users.length)];
                if (!user) {
                    break;
                }

                const dupVote = await prisma.vote.findUnique({
                    where: {
                        userId_postId: {
                            userId: user.id,
                            postId: postsList.id,
                        },
                    },
                });
                if (dupVote) {
                    continue;
                }

                const dummyData: VoteCreateInput = {
                    option: Math.floor(Math.random() * 2) + 1,
                    user: { connect: { id: user.id } },
                    post: { connect: { id: postsList.id } },
                };

                try {
                    await voteServices.createVote(dummyData);
                    console.log(`(${postsList.id}) 게시글에 대해 ${user.id} 사용자 투표 성공`);
                } catch (err) {
                    console.error(
                        `(${postsList.id}) 게시글에 대해 ${user.id} 사용자 투표 실패`,
                    );
                }
            // }
        }

    } catch (err) {
        console.log("시딩 중 오류");
    } finally {
        await prisma.$disconnect();
    }
}

seedVotes(1).then();


// 하나의 글에 몇 번의 투표가 이루어질지도 랜덤화 함
//
// // 문제는 이 투표 수가 사용자 수를 넘으면 안 됨
// const targetVoteCount = Math.min(Math.floor(Math.random() * 30) + 5, users.length);
//
// // 투표하는 사용자 목록을 먼저 준비할 것임 (안 겹치게)
//
// // 장점1 : DB에 절대 겹치지 않음 => 오류가 나지 않음
// // 장점2 : 위에서 정한 targetVoteCount 수만큼 딱 맞게 투표가 등록됨
// const selectedUsers: User[] = [];
// while (selectedUsers.length < targetVoteCount) {
//     const user = users[Math.floor(Math.random() * users.length)];
//
//     if (user && !selectedUsers.includes(user)) {
//         selectedUsers.push(user);
//     }
// }
//
// ==> dummyData = user: { connect: { id: selectedUsers.id } }

// 투표 사용자 수를 넘기지 않으면서도, 같은 유저가 포스트에 반복되는 걸 방지하는 방식