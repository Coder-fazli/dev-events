# MongoDB Setup Guide

This guide explains how to use the MongoDB connection in your Next.js application.

## 📁 Files Created

- `lib/mongodb.ts` - Main database connection module
- `lib/mongodb-usage-example.ts` - Usage examples
- `.env.local.example` - Environment variable template

## 🚀 Quick Start

### 1. Set up environment variables

Create a `.env.local` file in your project root:

```bash
MONGODB_URI=your_mongodb_connection_string
```

**Examples:**
- MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`
- Local MongoDB: `mongodb://localhost:27017/my-database`

### 2. Import and use the connection

```typescript
import connectToDatabase from '@/lib/mongodb';

// In API route or Server Component
await connectToDatabase();
```

## 💡 Key Features

✅ **Connection Caching** - Prevents multiple connections during development
✅ **TypeScript Support** - Full type safety without using `any`
✅ **Error Handling** - Proper error messages and retry logic
✅ **Production Ready** - Optimized settings for production use
✅ **Hot Reload Safe** - Handles Next.js development hot reloads

## 📝 Usage Examples

### API Route (App Router)

```typescript
// app/api/users/route.ts
import connectToDatabase from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await connectToDatabase();

    // Use your models here
    // const users = await User.find({});

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Database connection failed' },
      { status: 500 }
    );
  }
}
```

### Server Component

```typescript
// app/users/page.tsx
import connectToDatabase from '@/lib/mongodb';

export default async function UsersPage() {
  await connectToDatabase();

  // Fetch data
  // const users = await User.find({}).lean();

  return <div>{/* Render users */}</div>;
}
```

### Server Action

```typescript
// app/actions/users.ts
'use server';

import connectToDatabase from '@/lib/mongodb';

export async function createUser(formData: FormData) {
  await connectToDatabase();

  // Process form data
  const name = formData.get('name');

  // Save to database
  // await User.create({ name });

  return { success: true };
}
```

## 🔧 Creating Models

```typescript
// lib/models/User.ts
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

// Prevent model recompilation in development
export const User = mongoose.models.User || mongoose.model('User', userSchema);
```

## ⚠️ Important Notes

1. **Always await the connection** before using models
2. **Don't call `connectToDatabase()` multiple times** - it's cached automatically
3. **Use `.lean()` in Server Components** for better performance
4. **Restart dev server** after changing `.env.local`

## 🐛 Troubleshooting

### Connection errors
- Check your `MONGODB_URI` is correct
- Verify network access in MongoDB Atlas (IP whitelist)
- Ensure MongoDB is running (for local development)

### Type errors
- Make sure mongoose is installed: `npm install mongoose`
- Check TypeScript version is compatible

### Multiple connections
- The connection is cached, but if issues persist, check for multiple database initialization calls

## 📚 Resources

- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Next.js Database Documentation](https://nextjs.org/docs/app/building-your-application/data-fetching)
