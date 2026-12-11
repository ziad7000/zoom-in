const mongoose = require('mongoose');

const getMongoUri = () => {
  return (
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    process.env.DATABASE_URL ||
    'mongodb://127.0.0.1:27017/zoomin'
  );
};

// Cache connection across warm serverless invocations (e.g. Vercel Functions)
const globalCache = globalThis.__zoominMongooseCache || (globalThis.__zoominMongooseCache = {
  conn: null,
  promise: null
});

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (globalCache.promise) {
    return globalCache.promise;
  }

  const uri = getMongoUri();
  const isServerless = Boolean(process.env.VERCEL);

  globalCache.promise = mongoose
    .connect(uri, {
      maxPoolSize: isServerless ? 5 : 10,
      serverSelectionTimeoutMS: 5000
    })
    .then((conn) => {
      globalCache.conn = conn;
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
      return conn;
    })
    .catch((error) => {
      globalCache.promise = null;
      console.error(`[Database Error] Failed to connect: ${error.message}`);
      if (process.env.NODE_ENV !== 'test' && !isServerless) {
        process.exit(1);
      }
      throw error;
    });

  return globalCache.promise;
};

const disconnectDB = async () => {
  globalCache.conn = null;
  globalCache.promise = null;
  await mongoose.disconnect();
};

module.exports = {
  connectDB,
  disconnectDB,
  getMongoUri
};
