import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`ShopSphere API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`)))
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
