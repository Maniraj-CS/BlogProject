import express from 'express';
import dotenv from 'dotenv';
import sql from './db/auther.db.js';
import router from './routes/blog.routes.js';
import { v2 as cloudinary } from 'cloudinary';
import { getRabbitMQChannel } from './utils/rabbitmq.utils.js';
import cors from 'cors';

dotenv.config();
cloudinary.config({ 
  cloud_name: process.env.Cloudeinary_CLOUD_NAME as string, 
  api_key: process.env.Cloudeinary_API_KEY as string, 
  api_secret: process.env.Cloudeinary_API_SECRET as string
});


const app = express();
const PORT = process.env.PORT  as string || 3001;
getRabbitMQChannel();

async function initDB() {

    try {   

        await sql`
            CREATE TABLE IF NOT EXISTS blogs(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description VARCHAR (255) NOT NULL,
                blogcontent TEXT NOT NULL,
                image VARCHAR(255) NOT NULL,
                category VARCHAR(255) NOT NULL,
                autherid VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

         await sql`
            CREATE TABLE IF NOT EXISTS comments(
                id SERIAL PRIMARY KEY,
                comment VARCHAR(255) NOT NULL,
                userid VARCHAR(255) NOT NULL,
                username VARCHAR(255) NOT NULL,
                blogid VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

         await sql`
            CREATE TABLE IF NOT EXISTS savedblogs(
                id SERIAL PRIMARY KEY,
                userid VARCHAR(255) NOT NULL,
                blogid VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;
        
        console.log('Database Initilize successfully')
    } catch (error) {
         
        if(error instanceof Error){
           console.log( error)
        }else{
              console.log("Unknown error during database initialization")
        }
    }

}


app.use(express.json());
app.use(cors());


app.use('/api/v1', router);


initDB()
.then(()=> {


     app.listen(PORT, () => {
    console.log(`Author Service is listening on port ${PORT}`);
    });
})
.catch((error) => {
    console.error("Failed to initialize database:", error);
    process.exit(1);
});

