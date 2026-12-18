import postService from "../src/services/postService.ts";
import userService from "../src/services/userService.ts";
import { ReplyCreateInput } from "../src/generated/prisma/models/Reply.ts";
import replyService from "../src/services/replyService.ts";
import prisma from "../src/config/prisma.ts";

const mockReplyList = [
    "이건 솔직히 논란의 여지가 없다 ㅋㅋㅋ 무조건 1번이지!",
    "2번 고른 사람들은 진짜 맛알못인가... 진지하게 이해가 안 가네",
    "진지하게 과학적 근거를 대자면 1번이 맞음. 반박 시 내 말이 다 맞음",
    "아니 2번이 진리인데 왜 표가 이거밖에 안 나옴? 집단 지성 다 죽었냐?",
    "중립 기어 박으려다가 1번 진영 논리보고 감탄해서 바로 1번 찍고 갑니다",
    "와 실시간으로 투표 결과 박빙인거 봐라 ㅋㅋㅋ 전장 웅장해진다",
    "오늘도 평화로운 대난투 전장... 난 외롭게 2번에 한 표 던진다",
    "1번 고른 형들 나중에 나랑 키보드로 한판 더 뜨자",
    "이건 가치관의 차이라 정답이 없지만, 어쨌든 내 선택은 2번임.",
    "와... 댓글 창 보러 들어왔는데 예상대로 혼돈의 카오스네 ㅋㅋㅋ",
    "다들 진정해... 어차피 내일 출근해야 되잖아...",
    "이 토론 올린 사람 칭찬해. 간만에 도파민 터지는 주제네.",
];

// 누가 어떤 게시글에 댓글 등록

// 서비스에게 댓글 등록을 요청하기 위해서 필요한 정보
// 1. 어떤 사용자 (userId)
// 2. 어떤 게시글 (postId)       => postService
// 3. 댓글 내용 (content)

async function seedReplies(count: number) {
    try {
        const { list: posts } = await postService.getPostList(undefined, 1, 30001);
        if (posts.length === 0) {
            console.log("언디파인드 포스트, 시딩x");
            return;
        }

        const { list: users } = await userService.getUserList(1, 30000);
        if (users.length === 0) {
            console.log("언디파인드 유저, 시딩x");
            return;
        }

        for (const post of posts) {

            const targetReplyCount = Math.floor(Math.random() * 30) + 1;

            for (let i = 0; i < targetReplyCount; i++) {

                const user = users[Math.floor(Math.random() * users.length)];
                if (!user) {
                    break;
                }

                const topic = mockReplyList[Math.floor(Math.random() * mockReplyList.length)];
                if (!topic) {
                    break;
                }

                const dummyData: ReplyCreateInput = {
                    content: `${topic} / 테스트용 자동화 글입니다.`,
                    user: { connect: { id: user.id } },
                    post: { connect: { id: post.id } },
                };
                try {
                    await replyService.createReply(dummyData);
                    console.log(`(${post.id}) 게시글에 대해 (${user.id}) 사용자 댓글 작성 성공`);
                } catch (err) {
                    console.error(`(${post.id}) 게시글에 대해 (${user.id}) 사용자 댓글 작성 실패`);
                }
            }
        }
    } catch (err) {
        console.log(err, "시딩 중 오류");
    } finally {
        await prisma.$disconnect();
    }
}

seedReplies(6).then();
