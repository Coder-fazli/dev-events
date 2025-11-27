import mongoose from 'mongoose';

/**
 * Global declaration for cached mongoose connection
 * This prevents TypeScript errors when accessing global variables
 */
declare global {
  // eslint-disable-next-line no-var
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

/**
 * MongoDB connection URI from environment variables
 * Make sure to set MONGODB_URI in your .env.local file
 */
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env.local'
  );
}

/**
 * Cache the mongoose connection across hot reloads in development
 * This prevents multiple connections from being created during development
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Establishes a connection to MongoDB using Mongoose
 *
 * Features:
 * - Connection caching to prevent multiple connections in development
 * - Proper TypeScript typing without using 'any'
 * - Error handling for missing environment variables
 * - Optimized connection settings for production
 *
 * @returns {Promise<typeof mongoose>} The mongoose instance with active connection
 */
async function connectToDatabase(): Promise<typeof mongoose> {
  // Return cached connection if it exists
  if (cached.conn) {
    return cached.conn;
  }

  // Create new connection promise if it doesn't exist
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable mongoose buffering
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, opts).then((mongooseInstance) => {
      console.log('✅ Successfully connected to MongoDB');
      return mongooseInstance;
    });
  }

  try {
    // Wait for the connection to be established
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear the promise on error to allow retry
    cached.promise = null;
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }

  return cached.conn;
}

export default connectToDatabase;
