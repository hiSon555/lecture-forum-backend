import { VoteCreateInput, VoteWhereUniqueInput } from "../generated/prisma/models/Vote.ts";
import prisma from "../config/prisma.ts";

const createVote = async (data: VoteCreateInput) => {
    return await prisma.vote.create({
        data
    })
}

const deleteVote = async (where: VoteWhereUniqueInput) => {
    return await prisma.vote.delete({
        where
    })
}

export default {
    createVote,
    deleteVote,
};