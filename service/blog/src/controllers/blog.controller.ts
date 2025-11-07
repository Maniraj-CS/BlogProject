import sql from "../db/blog.db.config.js";
import { redis } from "../server.js";
import TryCatch from "../utils/TryCatch.utils.js";
import axios from "axios";


export const getAllBlogs = TryCatch( async ( req , res ) => {
        let blogs;

     const { searchQuery="" , category="" } = req.query;

     const cacheKey = `blogs:${ searchQuery }:${ category }`;

     const cached = await redis.get( cacheKey );

     if( cached ){

        console.log("Serving from redis cache")
        return res.status( 200 ).json( JSON.parse( cached ) );

     }

     if( searchQuery && category ) {

         blogs =  await sql`SELECT * FROM blogs WHERE (title ILIKE 
        ${'%' + String( searchQuery ) + '%'} OR description ILIKE 
        ${'%' + String( searchQuery ) + '%'} ) AND category = ${category} 
        ORDER BY created_at DESC`;
     }else if( searchQuery ) {
         blogs =  await sql`SELECT * FROM blogs WHERE title ILIKE 
        ${'%' + String( searchQuery ) + '%'} OR description ILIKE 
        ${'%' + String( searchQuery ) + '%'} ORDER BY created_at DESC`;
     } else if( category ) {
            blogs =  await sql`SELECT * FROM blogs WHERE 
            category = ${category} ORDER BY created_at DESC`;
     }
     else{
            blogs =  await sql`SELECT * FROM blogs ORDER BY created_at DESC`;
     }

     console.log("Serving from Postgres DB")

     await redis.set( cacheKey , JSON.stringify( blogs ) , { EX: 3600 } ); // Cache for 1 hour

     return res.status( 200 ).json(  blogs  );
})

export const getSingleBlog = TryCatch( async ( req , res ) => {
        const { blogId } = req.params;

        const cachekey = `blog:${ blogId }`;

         const cached = await redis.get( cachekey );

         if( cached ){

            console.log("Serving single blog from redis cache")
            return res.status( 200 ).json( JSON.parse( cached ) );
            
         }

        const blog =  await sql`SELECT * FROM blogs WHERE id = ${ blogId }`;

        if( blog.length === 0 ) {
            return res.status( 404 ).json( { message : "Blog not found" } );
        }

        const {data} = await axios.get(`${process.env.USER_SERVICE_URL}/api/v1/user/${blog[0]?.autherid}`);

         console.log("Serving single blog from Postgres DB")
         await redis.set( cachekey , JSON.stringify( { blog: blog[0], auther: data } ) , { EX: 3600 } ); // Cache for 1 hour

        return res.status( 200 ).json( {
             blog: blog[0],
             auther: data
        } );
});