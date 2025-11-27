# Database Layer Documentation

This folder contains Mongoose models and TypeScript interfaces for the database layer.

## 📁 Structure

```
database/
├── event.model.ts    # Event model with auto-generated slug
├── booking.model.ts  # Booking model with event relationship
├── index.ts          # Central export point
└── README.md         # This file
```

## 🎯 Models

### Event Model

**Fields:**
- `title` (string, required) - Event title
- `slug` (string, unique, auto-generated) - URL-friendly slug
- `description` (string, required) - Full event description
- `overview` (string, required) - Brief overview
- `image` (string, required) - Image URL
- `createdAt` (Date, auto) - Creation timestamp
- `updatedAt` (Date, auto) - Last update timestamp

**Features:**
- Auto-generates slug from title using slugify
- Validates image URL format
- Unique slug index for fast lookups
- TypeScript interfaces for type safety

### Booking Model

**Fields:**
- `eventId` (ObjectId, required) - Reference to Event
- `userId` (string, required) - User identifier
- `userName` (string, required) - User's name
- `userEmail` (string, required) - User's email
- `ticketCount` (number, required) - Number of tickets (1-10)
- `totalAmount` (number, required) - Total payment amount
- `bookingStatus` (enum, default: 'pending') - Status: pending | confirmed | cancelled
- `paymentStatus` (enum, default: 'pending') - Status: pending | paid | refunded
- `bookingDate` (Date, auto) - When booking was made
- `createdAt` (Date, auto) - Creation timestamp
- `updatedAt` (Date, auto) - Last update timestamp

**Features:**
- Relationship with Event model
- Email validation
- Ticket count limits (1-10)
- Status enums with validation
- Compound indexes for performance

## 🚀 Usage Examples

### Basic Import

```typescript
import { Event, Booking } from '@/database';
import type { IEvent, IBooking } from '@/database';
```

### Creating an Event

```typescript
import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

// Connect to database first
await connectToDatabase();

// Create new event
const event = await Event.create({
  title: 'Tech Conference 2024',
  description: 'Annual technology conference...',
  overview: 'Join us for the biggest tech event of the year',
  image: 'https://example.com/event.jpg',
  // slug is auto-generated from title
});

console.log(event.slug); // 'tech-conference-2024'
```

### Finding Events

```typescript
// Find by slug
const event = await Event.findBySlug('tech-conference-2024');

// Find all events
const events = await Event.find({});

// Find with pagination
const events = await Event.find({})
  .limit(10)
  .skip(0)
  .sort({ createdAt: -1 });
```

### Creating a Booking

```typescript
import { Booking } from '@/database';

const booking = await Booking.create({
  eventId: event._id,
  userId: 'user123',
  userName: 'John Doe',
  userEmail: 'john@example.com',
  ticketCount: 2,
  totalAmount: 100.00,
});
```

### Finding Bookings

```typescript
// Find all bookings for an event
const bookings = await Booking.findByEvent(eventId);

// Find all bookings by a user
const userBookings = await Booking.findByUser(userId);

// Find confirmed bookings
const confirmed = await Booking.findConfirmed();

// Find with population (includes event details)
const bookings = await Booking.find({ userId })
  .populate('eventId')
  .exec();
```

### Updating Booking Status

```typescript
// Using instance methods
const booking = await Booking.findById(bookingId);

// Confirm booking
await booking.confirm();

// Cancel booking
await booking.cancel();

// Mark as paid
await booking.markAsPaid();
```

### API Route Example

```typescript
// app/api/events/route.ts
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Event } from '@/database';

export async function GET() {
  try {
    await connectToDatabase();
    const events = await Event.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const event = await Event.create(body);
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    );
  }
}
```

### Server Component Example

```typescript
// app/events/[slug]/page.tsx
import connectToDatabase from '@/lib/mongodb';
import { Event, Booking } from '@/database';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EventPage({ params }: PageProps) {
  const { slug } = await params;
  await connectToDatabase();

  const event = await Event.findBySlug(slug);
  const bookings = await Booking.findByEvent(event._id);

  if (!event) {
    return <div>Event not found</div>;
  }

  return (
    <div>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p>Total Bookings: {bookings.length}</p>
    </div>
  );
}
```

### Server Action Example

```typescript
// app/actions/bookings.ts
'use server';

import connectToDatabase from '@/lib/mongodb';
import { Booking } from '@/database';
import { revalidatePath } from 'next/cache';

export async function createBooking(formData: FormData) {
  await connectToDatabase();

  const bookingData = {
    eventId: formData.get('eventId') as string,
    userId: formData.get('userId') as string,
    userName: formData.get('userName') as string,
    userEmail: formData.get('userEmail') as string,
    ticketCount: Number(formData.get('ticketCount')),
    totalAmount: Number(formData.get('totalAmount')),
  };

  try {
    const booking = await Booking.create(bookingData);
    revalidatePath('/events');
    return { success: true, booking: booking.getPublicData() };
  } catch (error) {
    return { success: false, error: 'Failed to create booking' };
  }
}
```

## 🔧 Static Methods

### Event Model

- `Event.findBySlug(slug: string)` - Find event by slug

### Booking Model

- `Booking.findByEvent(eventId: string)` - Find all bookings for an event
- `Booking.findByUser(userId: string)` - Find all bookings by a user
- `Booking.findConfirmed()` - Find all confirmed bookings

## 🎨 Instance Methods

### Event Model

- `event.getPublicData()` - Returns public-safe event data

### Booking Model

- `booking.confirm()` - Confirms the booking
- `booking.cancel()` - Cancels the booking
- `booking.markAsPaid()` - Marks booking as paid and confirmed
- `booking.getPublicData()` - Returns public-safe booking data

## 📊 Indexes

### Event Model
- `slug` - Unique index for fast slug lookups

### Booking Model
- `eventId` - Index for event-based queries
- `userId` - Index for user-based queries
- `userEmail` - Index for email lookups
- `{ eventId, bookingStatus }` - Compound index
- `{ userId, bookingDate }` - Compound index with sorting

## ⚠️ Important Notes

1. **Always connect to database first:**
   ```typescript
   await connectToDatabase();
   ```

2. **Slug is auto-generated** - Don't provide it when creating events

3. **Use `.lean()` in Server Components** for better performance:
   ```typescript
   const events = await Event.find({}).lean();
   ```

4. **Validate data before creating** - Models have built-in validation

5. **Use TypeScript interfaces** for type safety:
   ```typescript
   import type { IEvent, IBooking } from '@/database';
   ```

## 🐛 Common Issues

### Duplicate slug error
- The slug is auto-generated from title
- If you get duplicate key error, the title is too similar to an existing event
- Solution: Make the title unique

### Validation errors
- Check all required fields are provided
- Ensure email format is valid
- Ticket count must be 1-10
- Image must be a valid URL

### Population not working
- Make sure to use `.populate('eventId')` for bookings
- Call `.exec()` at the end of the query chain

## 📚 Resources

- [Mongoose Documentation](https://mongoosejs.com/)
- [TypeScript with Mongoose](https://mongoosejs.com/docs/typescript.html)
- [Next.js Database Integration](https://nextjs.org/docs/app/building-your-application/data-fetching)
