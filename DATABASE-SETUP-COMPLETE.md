# ✅ Database Layer Setup Complete

## 📦 What Was Created

### Core Database Files (3 required files)

1. **`database/event.model.ts`** ✅
   - Event model with TypeScript interfaces
   - Auto-generated slug from title
   - Fields: title, slug, description, overview, image
   - Timestamps: createdAt, updatedAt
   - Static method: `findBySlug()`
   - Instance method: `getPublicData()`

2. **`database/booking.model.ts`** ✅
   - Booking model with Event relationship
   - Fields: eventId, userId, userName, userEmail, ticketCount, totalAmount, bookingStatus, paymentStatus
   - Status enums with validation
   - Static methods: `findByEvent()`, `findByUser()`, `findConfirmed()`
   - Instance methods: `confirm()`, `cancel()`, `markAsPaid()`, `getPublicData()`

3. **`database/index.ts`** ✅
   - Central export point for all models
   - Exports Event and Booking models
   - Exports TypeScript interfaces

### Additional Support Files

4. **`database/README.md`** - Complete documentation
5. **`database/test-usage.ts`** - Usage examples and tests
6. **`types/slugify.d.ts`** - TypeScript declarations for slugify

## 🎯 Key Features

### Event Model
- ✅ **Auto-generated slugs** - Automatically creates URL-friendly slugs from titles
- ✅ **Unique slugs** - Indexed for fast lookups and prevents duplicates
- ✅ **URL validation** - Validates image URLs
- ✅ **Full TypeScript support** - Strongly typed with interfaces
- ✅ **Pre-save middleware** - Handles slug generation automatically

### Booking Model
- ✅ **Event relationship** - References Event model via eventId
- ✅ **Email validation** - Built-in email format validation
- ✅ **Ticket limits** - Enforces 1-10 tickets per booking
- ✅ **Status management** - Enum validation for bookingStatus and paymentStatus
- ✅ **Compound indexes** - Optimized for common query patterns
- ✅ **Helper methods** - Easy status updates (confirm, cancel, markAsPaid)

## 🚀 Quick Start

### 1. Import Models

```typescript
import { Event, Booking } from '@/database';
import type { IEvent, IBooking } from '@/database';
```

### 2. Create an Event

```typescript
import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

await connectToDatabase();

const event = await Event.create({
  title: 'My Event',
  description: 'Event description...',
  overview: 'Event overview...',
  image: 'https://example.com/image.jpg',
});

console.log(event.slug); // 'my-event' (auto-generated)
```

### 3. Create a Booking

```typescript
const booking = await Booking.create({
  eventId: event._id,
  userId: 'user123',
  userName: 'John Doe',
  userEmail: 'john@example.com',
  ticketCount: 2,
  totalAmount: 100.00,
});
```

### 4. Find and Update

```typescript
// Find event by slug
const event = await Event.findBySlug('my-event');

// Find bookings for event
const bookings = await Booking.findByEvent(event._id);

// Update booking status
const booking = await Booking.findById(bookingId);
await booking.markAsPaid(); // Sets status to paid and confirmed
```

## 📊 Database Schema

### Event Collection
```
{
  _id: ObjectId,
  title: String (required, max 200 chars),
  slug: String (unique, indexed, auto-generated),
  description: String (required),
  overview: String (required),
  image: String (required, validated URL),
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Collection
```
{
  _id: ObjectId,
  eventId: ObjectId (ref: Event, indexed),
  userId: String (required, indexed),
  userName: String (required),
  userEmail: String (required, validated),
  ticketCount: Number (1-10),
  totalAmount: Number (min: 0),
  bookingStatus: Enum ['pending', 'confirmed', 'cancelled'],
  paymentStatus: Enum ['pending', 'paid', 'refunded'],
  bookingDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Static Methods

### Event
- `Event.findBySlug(slug: string)` - Find event by slug

### Booking
- `Booking.findByEvent(eventId: string)` - Find all bookings for an event
- `Booking.findByUser(userId: string)` - Find all user bookings (sorted by date)
- `Booking.findConfirmed()` - Find all confirmed bookings

## 🎨 Instance Methods

### Event
- `event.getPublicData()` - Returns sanitized public data

### Booking
- `booking.confirm()` - Set status to confirmed
- `booking.cancel()` - Set status to cancelled
- `booking.markAsPaid()` - Set payment to paid and booking to confirmed
- `booking.getPublicData()` - Returns sanitized public data

## 📚 Usage in Next.js

### API Route
```typescript
// app/api/events/route.ts
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

export async function GET() {
  await connectToDatabase();
  const events = await Event.find({});
  return NextResponse.json({ events });
}
```

### Server Component
```typescript
// app/events/page.tsx
import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

export default async function EventsPage() {
  await connectToDatabase();
  const events = await Event.find({}).lean();

  return (
    <div>
      {events.map(event => (
        <div key={event._id}>{event.title}</div>
      ))}
    </div>
  );
}
```

### Server Action
```typescript
// app/actions/events.ts
'use server';

import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

export async function createEvent(formData: FormData) {
  await connectToDatabase();

  const event = await Event.create({
    title: formData.get('title'),
    description: formData.get('description'),
    overview: formData.get('overview'),
    image: formData.get('image'),
  });

  return { success: true, slug: event.slug };
}
```

## 📦 Dependencies Installed

- ✅ `mongoose` (v9.0.0) - Already installed
- ✅ `slugify` - Installed for slug generation

## ⚠️ Important Notes

1. **Always connect first**: Call `await connectToDatabase()` before any database operations
2. **Slug auto-generation**: Don't provide slug when creating events - it's automatic
3. **Type safety**: Use TypeScript interfaces for full type safety
4. **Validation**: Models have built-in validation - errors will be thrown for invalid data
5. **Indexes**: Slug and eventId/userId are indexed for fast queries

## 🧪 Testing

Run the test file to verify everything works:

```typescript
// In database/test-usage.ts
import { runAllTests } from '@/database/test-usage';

await runAllTests();
```

## 📖 Documentation

Full documentation is available in:
- `database/README.md` - Complete API documentation
- `database/test-usage.ts` - Working examples

## ✨ What's Next?

1. Set up your MongoDB connection in `.env.local`:
   ```
   MONGODB_URI=your_mongodb_connection_string
   ```

2. Start using the models in your API routes, Server Components, or Server Actions

3. Create more models following the same pattern

## 🎉 You're All Set!

The database layer is production-ready with:
- ✅ Full TypeScript support (no `any` types)
- ✅ Proper validation and error handling
- ✅ Optimized indexes for performance
- ✅ Clean, readable, well-documented code
- ✅ Auto-generated slugs
- ✅ Relationship between Event and Booking
- ✅ Helpful static and instance methods
