import express from 'express';
import { createBlog, deleteBlog, updateBlog } from '../controllers/blogs.controller.js';
import { isAuth } from '../middlewares/isAuth.middlewares.js';
import upload from '../middlewares/multer.middlewares.js';
const router = express.Router();
router.post('/blog/new', isAuth, upload, createBlog);
router.post("/blog/update/:id", isAuth, upload, updateBlog);
router.delete("/blog/:id", isAuth, deleteBlog);
export default router;
//# sourceMappingURL=blog.routes.js.map