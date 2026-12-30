import { Router } from "express";
import { authenticate, requiredAdmin } from "../../middlewares/auth.ts";
import adminCategoryRouter from "./adminCategoryRouter.ts";
import adminUserRouter from "./adminUserRouter.ts";
import adminInquiryRouter from "./adminInquiryRouter.ts";
import adminNoticeRouter from "./adminNoticeRouter.ts";
import adminDashboardRouter from "./adminDashboardRouter.ts";

// 관리자용 라우터
// 이 라우터에는 일반 사용자는 도착되지 말아야 됨 <- 사용자 권한 검증
const router = Router();

// 이 미들웨어를 '사용'합니다
router.use(authenticate);
router.use(requiredAdmin);

router.use("/category", adminCategoryRouter);
router.use("/user", adminUserRouter);
router.use("/inquiry", adminInquiryRouter);
router.use("/notice", adminNoticeRouter);
router.use("/dashboard", adminDashboardRouter);


export default router;