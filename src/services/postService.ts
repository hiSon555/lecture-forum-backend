import { PostCreateInput, PostUpdateInput } from "../generated/prisma/models/Post.ts";
import prisma from "../config/prisma.ts";
import { Post } from "../generated/prisma/client.ts";

const getPostById = async (id: number) => {
    return await prisma.post.findUnique({
        where: { id },
    });
};

const createPost = async (data: PostCreateInput) => {
    return await prisma.post.create({
        data,
    });
};

const updatePost = async (id: number, data: PostUpdateInput) => {
    return await prisma.post.update({
        data,
        where: {
          id
        },
    })
}

export default {
    getPostById,
    createPost,
    updatePost,
};
