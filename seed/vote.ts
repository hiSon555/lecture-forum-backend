// 모든 글에 대해서 / 임의의 사용자가 / 투표를 1번이나 2번에 랜덤으로 / 등록하게 하는 시딩 작업

import postService from "../src/services/postService.ts";
import userService from "../src/services/userService.ts";
import prisma from "../src/config/prisma.ts";
import { VoteCreateInput } from "../src/generated/prisma/models/Vote.ts";
import voteServices from "../src/services/voteServices.ts";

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
            for (let i = 0; i < count; i++) {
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
                    console.log(`[${i + 1}/${count}] (${postsList.id}) 게시글에 대해 ${user.id} 사용자 투표 성공`);
                } catch (err) {
                    console.error(
                        `[${i + 1}/${count}] (${postsList.id}) 게시글에 대해 ${user.id} 사용자 투표 실패`,
                    );
                }
            }
        }

    } catch (err) {
        console.log("시딩 중 오류");
    } finally {
        await prisma.$disconnect();
    }
}

seedVotes(1).then();