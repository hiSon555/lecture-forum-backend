import prisma from "../config/prisma.ts";
import { CategoryCreateInput, CategoryUpdateInput } from "../generated/prisma/models/Category.ts";
import { CategoryState } from "../generated/prisma/enums.ts";

const getCategoryById = async (id: number) => {
    return await prisma.category.findUnique({ where: { id } });
};

const getCategoryList = async (status?: CategoryState) => {
    // 목록 전체를 prisma를 통해 SELECT 해야 함
    // SELECT * FROM category ORDER BY id desc

    // findUnique() -> 고유값을 통해 1개의 행 데이터만 가져오는 메서드
    // findMany() -> 여러 개의 행(row) 데이터를 가져올 때 사용할 수 있는 메서드

    // 관리자 측에서 이 서비스를 사용했을 땐 필요없었지만,
    // 사용자 측에서 사용할 땐 WHERE절이 필요함 => 매개변수를 바꿔줘야 함
    return await prisma.category.findMany({
        where: status ? { status } : {},
        orderBy: {
            id: "desc"
        }
    });
}

const createCategory = async (data: CategoryCreateInput) => {
    return await prisma.category.create({
        data,
    });
};

const updateCategory = async (id: number, data: CategoryUpdateInput) => {
    // UPDATE category SET name = '아아' WHERE id = 2;

    // data 라는 매개변수에 { name: '아아' }
    // update 메서드도 create와 마찬가지로, 업데이트가 "끝난" category 데이터를 반환
    return await prisma.category.update({
        data,
        where: {
            id,
        },
    });
};

const toggleCategoryStatus = async (id: number) => {
    // id값으로 조회해서 category 정보를 가져오고,
    // SELECT * FROM category WHERE id = 2
    // SELECT 쿼리는 prisma의 어떤 메서드
    const category = await getCategoryById(id);
    if (!category) {
        throw new Error("CATEGORY_NOT_FOUND");
    }

    // status를 반대로 업데이트 하는 일
    const newStatus =
        category.status === CategoryState.ACTIVE ? CategoryState.INACTIVE : CategoryState.ACTIVE;
    const input: CategoryUpdateInput = {
        status: newStatus,
    };

    // service가 service를 호출
    return await updateCategory(id, input);
};

export default {
    getCategoryById,
    getCategoryList,
    createCategory,
    updateCategory,
    toggleCategoryStatus,
};
