import { Router } from "express";
import { getAllBlogs, getSingleBlog } from "../controllers/blog.controller.js";
const router = Router();
router.get("/blog/all", getAllBlogs);
router.get("/blog/:blogId", getSingleBlog);
export default router;
//# sourceMappingURL=blog.routes.js.map