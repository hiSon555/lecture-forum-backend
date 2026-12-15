import {
    VoteCreateInput,
    VoteWhereInput,
    VoteWhereUniqueInput,
} from "../generated/prisma/models/Vote.ts";
import prisma from "../config/prisma.ts";

const createVote = async (data: VoteCreateInput) => {
    return await prisma.vote.create({
        data
    })
}

const deleteVote = async (where: VoteWhereUniqueInput) => {
    // prisma.vote.delete() 는 "삭제 된" VOTE를 반환
    return await prisma.vote.delete({
        where
    })
}

const getVoted = async (where: VoteWhereInput) => {
    // 이 사용자가 그 게시글에 투표한 이력이 있는지 SELECT하고 true, false를 내보낼 것임
    // SELECT * FROM vote WHERE postId = ? AND userId = ? 쿼리를 보내서
    // 결과가 있으면 true를 리턴하고 결과가 없으면 false를 리턴
    const result = await prisma.vote.findFirst({
        where
    });
    
    let hasVoted = false;
    if (result) {
        hasVoted = true;
    }
    return hasVoted;
}

const getCount = async (id: number) => {
    const option1Count = await prisma.vote.count({
        where: {
            postId: id,
            option: 1
        }
    });
    const option2Count = await prisma.vote.count({
        where: {
            postId: id,
            option: 2
        }
    });

    return {
        option1Count,
        option2Count,
        totalCount: option1Count + option2Count,
    }
}

export default {
    createVote,
    deleteVote,
    getVoted,
    getCount,
};