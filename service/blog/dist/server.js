import express from 'express';
import dotenv from 'dotenv';
import router from './routes/blog.routes.js';
import { createClient } from 'redis';
import { startCacheConcumer } from './utils/consumer.utils.js';
import cors from 'cors';
dotenv.config();
const app = express();
const PORT = process.env.PORT;
startCacheConcumer();
app.use(express.json());
app.use(cors());
export const redis = createClient({
    url: process.env.Redis_Uri
});
redis.connect()
    .then(() => console.log("redis connected successfully"))
    .catch((err) => console.error("Redis connection failed:", err));
app.use('/api/v1', router);
app.listen(PORT, () => {
    console.log(`Blog Service is running on http://localhost:${PORT}`);
});
//# sourceMappingURL=server.js.map