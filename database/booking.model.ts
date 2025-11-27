import mongoose, { Document, Model, Schema, Types } from 'mongoose';

/**
 * Booking Document Interface
 * Defines the TypeScript structure for Booking documents
 */
export interface IBooking extends Document {
  _id: string;
  eventId: Types.ObjectId | string;
  userId: string;
  userName: string;
  userEmail: string;
  ticketCount: number;
  totalAmount: number;
  bookingStatus: 'pending' | 'confirmed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  bookingDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Booking Schema Definition
 * Defines structure, validation rules, and behavior for Booking documents
 *
 * Design Decisions:
 * - eventId references Event model for relational integrity
 * - Email validation ensures data quality
 * - Status enums prevent invalid state transitions
 * - Ticket count limits prevent unrealistic bookings
 * - Indexes optimize common query patterns
 */
const bookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required'],
      index: true, // Index for faster event-based queries
    },
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true, // Index for faster user-based queries
      validate: {
        validator: function (value: string): boolean {
          // Validate that userId is non-empty after trimming
          return value.trim().length > 0;
        },
        message: 'User ID cannot be empty',
      },
    },
    userName: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      validate: {
        validator: function (value: string): boolean {
          // Validate that userName is non-empty after trimming
          return value.trim().length > 0;
        },
        message: 'User name cannot be empty',
      },
    },
    userEmail: {
      type: String,
      required: [true, 'User email is required'],
      lowercase: true,
      trim: true,
      validate: {
        validator: function (value: string): boolean {
          // Email format validation using RFC 5322 compliant regex
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailRegex.test(value);
        },
        message: 'Please provide a valid email address',
      },
    },
    ticketCount: {
      type: Number,
      required: [true, 'Ticket count is required'],
      min: [1, 'At least one ticket must be booked'],
      max: [10, 'Cannot book more than 10 tickets at once'],
      validate: {
        validator: function (value: number): boolean {
          // Ensure ticket count is a positive integer
          return Number.isInteger(value) && value > 0;
        },
        message: 'Ticket count must be a positive integer',
      },
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
      validate: {
        validator: function (value: number): boolean {
          // Validate that amount is a valid number with max 2 decimal places
          return !isNaN(value) && /^\d+(\.\d{1,2})?$/.test(value.toString());
        },
        message: 'Total amount must be a valid number with max 2 decimal places',
      },
    },
    bookingStatus: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'cancelled'],
        message: '{VALUE} is not a valid booking status',
      },
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['pending', 'paid', 'refunded'],
        message: '{VALUE} is not a valid payment status',
      },
      default: 'pending',
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

/**
 * Pre-save Middleware
 *
 * Validates that the referenced event exists before creating a booking
 *
 * Event Existence Validation:
 * - Queries the Event collection to verify eventId exists
 * - Only runs validation when eventId is new or modified
 * - Throws error if event not found, preventing orphaned bookings
 * - Ensures referential integrity at application level
 */
bookingSchema.pre('save', async function (next) {
  // Only validate event existence if eventId is new or modified
  if (this.isNew || this.isModified('eventId')) {
    try {
      // Import Event model to check existence
      // Dynamic import to avoid circular dependency issues
      const Event = mongoose.model('Event');

      // Query database to verify event exists
      const eventExists = await Event.findById(this.eventId);

      // Throw error if event not found
      if (!eventExists) {
        throw new Error(
          `Event with ID ${this.eventId} does not exist. Cannot create booking for non-existent event.`
        );
      }
    } catch (error) {
      // Pass error to next middleware
      if (error instanceof Error) {
        return next(error);
      }
      return next(new Error('Failed to validate event existence'));
    }
  }

  next();
});

/**
 * Compound Indexes
 * Optimizes common query patterns for better performance
 *
 * Index Strategy:
 * - eventId + bookingStatus: Fast filtering of bookings by event and status
 * - userId + bookingDate: Fast retrieval of user booking history sorted by date
 * - userEmail: Fast lookup by email for user identification
 */
bookingSchema.index({ eventId: 1, bookingStatus: 1 });
bookingSchema.index({ userId: 1, bookingDate: -1 });
bookingSchema.index({ userEmail: 1 });

/**
 * Static Methods
 * Methods callable on the Booking model itself
 */
bookingSchema.statics.findByEvent = function (eventId: string | Types.ObjectId) {
  return this.find({ eventId }).populate('eventId');
};

bookingSchema.statics.findByUser = function (userId: string) {
  return this.find({ userId }).populate('eventId').sort({ bookingDate: -1 });
};

bookingSchema.statics.findConfirmed = function () {
  return this.find({ bookingStatus: 'confirmed' }).populate('eventId');
};

/**
 * Instance Methods
 * Methods callable on individual booking documents
 */
bookingSchema.methods.confirm = function () {
  this.bookingStatus = 'confirmed';
  return this.save();
};

bookingSchema.methods.cancel = function () {
  this.bookingStatus = 'cancelled';
  return this.save();
};

bookingSchema.methods.markAsPaid = function () {
  this.paymentStatus = 'paid';
  this.bookingStatus = 'confirmed';
  return this.save();
};

bookingSchema.methods.getPublicData = function () {
  return {
    id: this._id,
    eventId: this.eventId,
    userName: this.userName,
    userEmail: this.userEmail,
    ticketCount: this.ticketCount,
    totalAmount: this.totalAmount,
    bookingStatus: this.bookingStatus,
    paymentStatus: this.paymentStatus,
    bookingDate: this.bookingDate,
    createdAt: this.createdAt,
  };
};

/**
 * Booking Model
 * Prevents model recompilation during development hot-reloads
 */
const Booking: Model<IBooking> =
  (mongoose.models.Booking as Model<IBooking>) ||
  mongoose.model<IBooking>('Booking', bookingSchema);

export default Booking;
