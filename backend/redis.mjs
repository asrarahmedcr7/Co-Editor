import { createClient } from 'redis';

// Create and connect immediately
const redisClient = createClient({
  url: 'redis://localhost:6379'
});

// Handle errors
redisClient.on('error', (err) => console.log('Redis Client Error', err));

// Connect and export directly
await redisClient.connect();
console.log('Redis connected successfully');

export default redisClient;