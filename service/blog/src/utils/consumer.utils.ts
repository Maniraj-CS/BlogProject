import amqp from 'amqplib';
import { redis } from '../server.js';
import sql from '../db/blog.db.config.js';



interface CacheInvalidationMessage {
    action: string;
    keys: string[];
}

export const startCacheConcumer = async ()  => {
     try {

        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: 'localhost',
            port: 5672,
            username: 'admin',
            password: 'admin123',
         });

        const channel : amqp.Channel = await connection.createChannel();

        const queueName = 'cache-invalidation';

        await channel.assertQueue(queueName, { durable: true });

        console.log("Blog Service cache consumer started and waiting for messages...");

        channel.consume(queueName, async (msg) => {
            if (msg) {
                try {

                    const messageContent = msg.content.toString();
                    const message: CacheInvalidationMessage = JSON.parse(messageContent);

                     console.log("Blgo Service recived cache invalidation message ", message)

                    if (message.action === 'invalidateCache') {
                         
                         for( const pattern of message.keys){
                             const keys = await redis.keys(pattern);

                             if(keys.length > 0){
                                 await redis.del(keys);
                                 console.log(`Blog service invalidated ${keys.length} cache keys matching: ${pattern}`);


                             }

                             const  searchQuery = "";
                             const category = "" ;

                             const cacheKey = `blogs:${ searchQuery }:${ category }`;

                             const blogs = await sql`SELECT * FROM blogs ORDER BY created_at DESC`;

                             await redis.set(cacheKey, JSON.stringify(blogs), { EX: 3600 });

                             console.log(`Cache rebuilt with key: ${cacheKey}`);
                         }
                    }

                    channel.ack(msg);
                    
                } catch (error) {

                    if(error instanceof Error){
                        console.log("Error processing cache invalidation message:", error.message);  
                        
                        channel.nack(msg, false, true); // Discard the message
                    }else{
                        console.log("Unknown error processing cache invalidation message");

                           channel.nack(msg, false, true); // Discard the message
                    }
                    
                }
            }
        });
        
     } catch (error) {

            if(error instanceof Error){     
                console.log("Failed to start rabbitmq consumer:", error.message);
            }else{
                console.log("Unknown error in cache consumer");     

            }
        
     }
}