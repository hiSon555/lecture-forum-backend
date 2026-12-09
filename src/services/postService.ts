import { PostCreateInput } from "../generated/prisma/models/Post.ts";
import prisma from "../config/prisma.ts";

const createPost = async (data: PostCreateInput) => {
    return await prisma.post.create({
        data,
    });
};

export default {
    createPost,
};
