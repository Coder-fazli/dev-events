/**
 * DATABASE USAGE TEST FILE
 *
 * Demonstrates all features of Event and Booking models
 * including pre-save hooks, validation, and error handling
 */

import connectToDatabase from '@/lib/mongodb';
import { Event, Booking } from '@/database';
import type { IEvent, IBooking } from '@/database';

/**
 * Test 1: Event Creation with Auto-generated Slug
 * Demonstrates slug auto-generation from title
 */
async function testEventCreation() {
  await connectToDatabase();

  const event: IEvent = await Event.create({
    title: 'Next.js Conference 2024',
    description: 'Learn about the latest features in Next.js 15 and beyond.',
    overview: 'A full-day conference featuring talks from the Next.js core team.',
    image: 'https://example.com/nextjs-conf.jpg',
    date: new Date('2024-12-15'), // Will be normalized to UTC midnight
  });

  console.log('✅ Event created with slug:', event.slug);
  console.log('   Date normalized to:', event.date.toISOString());
  return event;
}

/**
 * Test 2: Slug Regeneration on Title Change
 * Demonstrates that slug only changes when title is modified
 */
async function testSlugRegeneration() {
  await connectToDatabase();

  // Create event
  const event = await Event.create({
    title: 'Original Title',
    description: 'Test description',
    overview: 'Test overview',
    image: 'https://example.com/test.jpg',
    date: new Date(),
  });

  const originalSlug = event.slug;
  console.log('✅ Original slug:', originalSlug);

  // Update description (slug should NOT change)
  event.description = 'Updated description';
  await event.save();
  console.log('   Slug after description change:', event.slug);
  console.log('   Slug unchanged:', event.slug === originalSlug);

  // Update title (slug SHOULD change)
  event.title = 'New Title Here';
  await event.save();
  console.log('   Slug after title change:', event.slug);
  console.log('   Slug changed:', event.slug !== originalSlug);

  return event;
}

/**
 * Test 3: Date Normalization
 * Demonstrates ISO format normalization to UTC midnight
 */
async function testDateNormalization() {
  await connectToDatabase();

  const inputDate = new Date('2024-12-15T14:30:00'); // 2:30 PM

  const event = await Event.create({
    title: 'Date Test Event',
    description: 'Testing date normalization',
    overview: 'Date should be normalized to midnight UTC',
    image: 'https://example.com/date-test.png',
    date: inputDate,
  });

  console.log('✅ Input date:', inputDate.toISOString());
  console.log('   Normalized date:', event.date.toISOString());
  console.log('   Time set to midnight:', event.date.toISOString().includes('T00:00:00'));

  return event;
}

/**
 * Test 4: Field Validation
 * Demonstrates validation for required and non-empty fields
 */
async function testFieldValidation() {
  await connectToDatabase();

  try {
    // This should fail - empty title
    await Event.create({
      title: '   ', // Empty after trim
      description: 'Test',
      overview: 'Test',
      image: 'https://example.com/test.jpg',
      date: new Date(),
    });
    console.log('❌ Validation should have failed for empty title');
  } catch (error) {
    console.log('✅ Empty title validation:', (error as Error).message);
  }

  try {
    // This should fail - invalid image URL
    await Event.create({
      title: 'Test Event',
      description: 'Test',
      overview: 'Test',
      image: 'not-a-valid-url',
      date: new Date(),
    });
    console.log('❌ Validation should have failed for invalid image');
  } catch (error) {
    console.log('✅ Image URL validation:', (error as Error).message);
  }

  try {
    // This should fail - invalid date
    await Event.create({
      title: 'Test Event',
      description: 'Test',
      overview: 'Test',
      image: 'https://example.com/test.jpg',
      date: 'invalid-date' as any,
    });
    console.log('❌ Validation should have failed for invalid date');
  } catch (error) {
    console.log('✅ Date validation:', (error as Error).message);
  }
}

/**
 * Test 5: Booking Creation with Event Validation
 * Demonstrates pre-save hook that verifies event exists
 */
async function testBookingWithValidEvent(eventId: string) {
  await connectToDatabase();

  const booking: IBooking = await Booking.create({
    eventId: eventId,
    userId: 'user_123',
    userName: 'John Doe',
    userEmail: 'john.doe@example.com',
    ticketCount: 2,
    totalAmount: 199.99,
  });

  console.log('✅ Booking created for valid event:', booking._id);
  return booking;
}

/**
 * Test 6: Booking with Non-existent Event
 * Demonstrates that booking fails if event doesn't exist
 */
async function testBookingWithInvalidEvent() {
  await connectToDatabase();

  try {
    // Use a valid ObjectId format but non-existent event
    await Booking.create({
      eventId: '507f1f77bcf86cd799439011', // Valid format, doesn't exist
      userId: 'user_123',
      userName: 'John Doe',
      userEmail: 'john@example.com',
      ticketCount: 2,
      totalAmount: 199.99,
    });
    console.log('❌ Should have failed - event does not exist');
  } catch (error) {
    console.log('✅ Event existence validation:', (error as Error).message);
  }
}

/**
 * Test 7: Email Validation
 * Demonstrates proper email format validation
 */
async function testEmailValidation(eventId: string) {
  await connectToDatabase();

  try {
    await Booking.create({
      eventId: eventId,
      userId: 'user_123',
      userName: 'John Doe',
      userEmail: 'invalid-email', // Invalid format
      ticketCount: 2,
      totalAmount: 199.99,
    });
    console.log('❌ Should have failed - invalid email format');
  } catch (error) {
    console.log('✅ Email validation:', (error as Error).message);
  }

  // Valid email should work
  const booking = await Booking.create({
    eventId: eventId,
    userId: 'user_124',
    userName: 'Jane Smith',
    userEmail: 'jane.smith@example.com', // Valid format
    ticketCount: 1,
    totalAmount: 99.99,
  });
  console.log('✅ Valid email accepted:', booking.userEmail);
}

/**
 * Test 8: Ticket Count Validation
 * Demonstrates ticket count range validation (1-10)
 */
async function testTicketCountValidation(eventId: string) {
  await connectToDatabase();

  try {
    // Too many tickets
    await Booking.create({
      eventId: eventId,
      userId: 'user_125',
      userName: 'Test User',
      userEmail: 'test@example.com',
      ticketCount: 15, // Exceeds max of 10
      totalAmount: 1499.99,
    });
    console.log('❌ Should have failed - too many tickets');
  } catch (error) {
    console.log('✅ Max ticket validation:', (error as Error).message);
  }

  try {
    // Zero tickets
    await Booking.create({
      eventId: eventId,
      userId: 'user_126',
      userName: 'Test User',
      userEmail: 'test@example.com',
      ticketCount: 0, // Below min of 1
      totalAmount: 0,
    });
    console.log('❌ Should have failed - zero tickets');
  } catch (error) {
    console.log('✅ Min ticket validation:', (error as Error).message);
  }
}

/**
 * Test 9: Finding Events and Bookings
 * Demonstrates static methods and queries
 */
async function testFindingRecords(eventId: string) {
  await connectToDatabase();

  // Find event by slug
  const event = await Event.findBySlug('nextjs-conference-2024');
  console.log('✅ Found event by slug:', event?.title);

  // Find bookings for an event
  const eventBookings = await Booking.findByEvent(eventId);
  console.log('✅ Event bookings count:', eventBookings.length);

  // Find bookings by user
  const userBookings = await Booking.findByUser('user_123');
  console.log('✅ User bookings count:', userBookings.length);

  // Find confirmed bookings
  const confirmedBookings = await Booking.findConfirmed();
  console.log('✅ Confirmed bookings count:', confirmedBookings.length);
}

/**
 * Test 10: Booking Status Updates
 * Demonstrates instance methods for status management
 */
async function testBookingStatusUpdates(bookingId: string) {
  await connectToDatabase();

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    console.log('❌ Booking not found');
    return;
  }

  // Initial status
  console.log('✅ Initial status:', booking.bookingStatus, '/', booking.paymentStatus);

  // Mark as paid (also confirms booking)
  await booking.markAsPaid();
  console.log('✅ After markAsPaid:', booking.bookingStatus, '/', booking.paymentStatus);

  // Get public data
  const publicData = booking.getPublicData();
  console.log('✅ Public data includes:', Object.keys(publicData).join(', '));
}

/**
 * Run All Tests
 * Executes comprehensive test suite
 */
export async function runAllTests() {
  console.log('🚀 Starting comprehensive database tests...\n');

  try {
    // Test 1: Event creation with slug
    console.log('--- Test 1: Event Creation ---');
    const event = await testEventCreation();
    console.log('');

    // Test 2: Slug regeneration
    console.log('--- Test 2: Slug Regeneration ---');
    await testSlugRegeneration();
    console.log('');

    // Test 3: Date normalization
    console.log('--- Test 3: Date Normalization ---');
    await testDateNormalization();
    console.log('');

    // Test 4: Field validation
    console.log('--- Test 4: Field Validation ---');
    await testFieldValidation();
    console.log('');

    // Test 5: Valid booking
    console.log('--- Test 5: Booking with Valid Event ---');
    const booking = await testBookingWithValidEvent(event._id);
    console.log('');

    // Test 6: Invalid event
    console.log('--- Test 6: Booking with Invalid Event ---');
    await testBookingWithInvalidEvent();
    console.log('');

    // Test 7: Email validation
    console.log('--- Test 7: Email Validation ---');
    await testEmailValidation(event._id);
    console.log('');

    // Test 8: Ticket count validation
    console.log('--- Test 8: Ticket Count Validation ---');
    await testTicketCountValidation(event._id);
    console.log('');

    // Test 9: Finding records
    console.log('--- Test 9: Finding Records ---');
    await testFindingRecords(event._id);
    console.log('');

    // Test 10: Status updates
    console.log('--- Test 10: Booking Status Updates ---');
    await testBookingStatusUpdates(booking._id);
    console.log('');

    console.log('✅ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
}

// Uncomment to run tests
// runAllTests();
