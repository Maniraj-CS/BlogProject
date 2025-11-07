import sql from "../db/auther.db.js";
import type { AuthRequest } from "../middlewares/isAuth.middlewares.js";
import getBuffer from "../utils/datauri.utils.js";
import { invalidateCacheJob} from "../utils/rabbitmq.utils.js";
import TryCatch from "../utils/TryCatch.utils.js";
import { v2 as cloudinary } from "cloudinary";

export const createBlog = TryCatch(async (req: AuthRequest, res) => {
      const { title, description, blogcontent, category } = req.body;

      const file = req.file;

      if (!file) {
            return res.status(400).json({ message: "Image file is required" });
      }

      const fileBuffer = getBuffer(file);

      if (!fileBuffer || !fileBuffer.content) {
            return res.status(400).json({ message: "Invalid image file" });
      }

      const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
            folder: "blogs",
      });

      const result =
            await sql`INSERT INTO blogs ( title , description , blogcontent , category , image , autherid ) 
      VALUES ( ${title} , ${description} , ${blogcontent} , ${category} , ${cloud.secure_url} , ${req.user?._id} )
       RETURNING * `;


       await invalidateCacheJob([`blogs:*`]);

      res
            .status(201)
            .json({ message: "Blog created successfully", blog: result[0] });
});

export const updateBlog = TryCatch(async (req: AuthRequest, res) => {
      const { id } = req.params;
      const { title, description, blogcontent, category } = req.body;

      const file = req.file;

      const blog = await sql`SELECT * FROM blogs WHERE id = ${id} AND autherid = ${req.user?._id}`;
      
      if (blog.length === 0) {      
            return res.status(404).json({ message: "Blog not found" });
      }

      let imageUrl = blog[0]?.image;
      
      if (file) {
            const fileBuffer = getBuffer(file); 
            if (!fileBuffer || !fileBuffer.content) {
                  return res.status(400).json({ message: "Invalid image file" });
            }

            const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
                  folder: "blogs",
            });

            imageUrl = cloud.secure_url;
      }

      const updatedBlod = await sql`UPDATE blogs SET 
            title = ${title || blog[0]?.title}, 
            description = ${description || blog[0]?.description}, 
            blogcontent = ${blogcontent || blog[0]?.blogcontent}, 
            category = ${category || blog[0]?.category}, 
            image = ${imageUrl} 
      WHERE id = ${id}  RETURNING * `;

      await invalidateCacheJob([`blogs:*` , `blog:${id}`]);

      res.status(200).json({ message: "Blog updated successfully", blog: updatedBlod[0] });
});

export const deleteBlog = TryCatch(async (req: AuthRequest, res) => {
      const { id } = req.params;

      const blog = await sql`SELECT * FROM blogs WHERE id = ${id} AND autherid = ${req.user?._id}`;
      
      if (blog.length === 0) {      
            return res.status(404).json({ message: "Blog not found" });
      }

      await sql`DELETE FROM savedblogs WHERE blogid = ${id} `;
      await sql`DELETE FROM comments WHERE blogid = ${id} `;
      await sql`DELETE FROM blogs WHERE id = ${id} `;

      await invalidateCacheJob([`blogs:*` , `blog:${id}`]);

      res.status(200).json({ message: "Blog deleted successfully" });
});
