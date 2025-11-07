import express from "express";
import { getUserProfile, loginUser, myProfile, updateProfilePiture, updateUserProfile } from "../controllers/user.controller.js";
import { isAuth } from "../middleware/isAuth.middleware.js";
import upload from "../middleware/multer.middleware.js";
const router = express.Router();
router.post("/login", loginUser);
router.get("/me", isAuth, myProfile);
router.get("/user/:userId", getUserProfile);
router.post("/user/update", isAuth, updateUserProfile);
router.post("/user/update/pic", isAuth, upload, updateProfilePiture);
export default router;
//# sourceMappingURL=user.routes.js.map