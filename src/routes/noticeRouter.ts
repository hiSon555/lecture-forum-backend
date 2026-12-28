import { Router } from "express";
import noticeController from "../controllers/noticeController.ts";

const router = Router();

router.get("/", noticeController.getNoticeList);
router.get("/:id", noticeController.getNoticeById);



export default Router;