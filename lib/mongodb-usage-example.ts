/**
 * USAGE EXAMPLE - MongoDB Connection
 *
 * This file demonstrates how to use the MongoDB connection
 * in your Next.js API routes or Server Components
 */

import connectToDatabase from './mongodb';
import mongoose from 'mongoose';

// ============================================
// Example 1: Using in API Route
// ============================================

/**
 * Example API route handler (e.g., app/api/users/route.ts)
 */
export async function exampleAPIRoute() {
  try {
    // Connect to database
    await connectToDatabase();

    // Now you can use mongoose models
    // const users = await User.find({});

    return { success: true };
  } catch (error) {
    console.error('Database error:', error);
    return { success: false, error: 'Database connection failed' };
  }
}

// ============================================
// Example 2: Creating a Mongoose Model
// ============================================

/**
 * Example User Schema and Model
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent model recompilation in development
const User = mongoose.models.User || mongoose.model('User', userSchema);

// ============================================
// Example 3: Using in Server Component
// ============================================

/**
 * Example Server Component (e.g., app/users/page.tsx)
 */
export async function UsersPage() {
  await connectToDatabase();

  // Fetch users from database
  // const users = await User.find({}).lean();

  return {
    // users: users,
  };
}

// ============================================
// Example 4: Using in Server Action
// ============================================

/**
 * Example Server Action (e.g., app/actions/users.ts)
 */
export async function createUser(formData: FormData) {
  'use server';

  await connectToDatabase();

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;

  // Create new user
  // const user = await User.create({ name, email });

  return { success: true };
}

export { User };
