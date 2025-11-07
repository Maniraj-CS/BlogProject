import amqp from 'amqplib';


let channel: amqp.Channel;

export const getRabbitMQChannel = async () => {
      try {
        
         const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: 'localhost',
            port: 5672,
            username: 'admin',
            password: 'admin123',
         });

         channel = await connection.createChannel();

         console.log("connected to RabbitMq")
      } catch (error) {
          if(error instanceof Error){
             console.log("Error connecting to RabbitMQ:", error.message);
          }else{
             console.log("Unknown error connecting to RabbitMQ");
          }
      }
}


export const publishToQueue = async (queueName: string, message: any) => {
    if (!channel) {
        throw new Error('RabbitMQ channel is not initialized. Call getRabbitMQChannel first.');
    }

    await channel.assertQueue(queueName, { durable: true });
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
        persistent: true,
    });
};  

export const invalidateCacheJob = async( cacheKeys : string[]) => {
      try {

         const message = {
             action : "invalidateCache",
             keys : cacheKeys
         }

         await publishToQueue('cache-invalidation', message);

         console.log("Cache invalidation Job published to Rabbitmq")
        
      } catch (error) {
          
            if(error instanceof Error){     
                console.log("Error publishing cache invalidation job to RabbitMQ:", error.message);
            }else{
                console.log("Unknown error publishing cache invalidation job to RabbitMQ");
            }
      }
}
