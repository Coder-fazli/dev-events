import mongoose, { Document, Model, Schema } from 'mongoose';
import slugify from 'slugify';

/**
 * Event Document Interface
 * Defines the TypeScript structure for Event documents
 */
export interface IEvent extends Document {
  _id: string;
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Event Schema Definition
 * Defines structure, validation rules, and behavior for Event documents
 */
const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
      validate: {
        validator: function (value: string): boolean {
          // Validate that title is non-empty after trimming
          return value.trim().length > 0;
        },
        message: 'Title cannot be empty',
      },
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true, // Unique index for faster slug-based queries
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      validate: {
        validator: function (value: string): boolean {
          // Validate that description is non-empty after trimming
          return value.trim().length > 0;
        },
        message: 'Description cannot be empty',
      },
    },
    overview: {
      type: String,
      required: [true, 'Event overview is required'],
      trim: true,
      validate: {
        validator: function (value: string): boolean {
          // Validate that overview is non-empty after trimming
          return value.trim().length > 0;
        },
        message: 'Overview cannot be empty',
      },
    },
    image: {
      type: String,
      required: [true, 'Event image URL is required'],
      validate: {
        validator: function (value: string): boolean {
          // Validate that image URL is properly formatted
          return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)$/i.test(value);
        },
        message: 'Please provide a valid image URL',
      },
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

/**
 * Pre-save Middleware
 *
 * Handles automatic slug generation and date normalization before saving
 *
 * Slug Generation:
 * - Generates a URL-friendly slug from the title
 * - Only regenerates if the slug doesn't exist OR the title has changed
 * - Uses slugify library with strict mode for clean URLs
 *
 * Date Normalization:
 * - Ensures date is stored in ISO format with consistent time
 * - Normalizes to UTC midnight for consistency
 * - Validates that the date is valid
 */
eventSchema.pre('save', function (next) {
  // Slug generation: only regenerate if title changed or slug doesn't exist
  if (!this.slug || this.isModified('title')) {
    this.slug = slugify(this.title, {
      lower: true,      // Convert to lowercase
      strict: true,     // Remove special characters
      remove: /[*+~.()'"!:@]/g, // Remove specific punctuation
    });
  }

  // Date normalization: ensure consistent ISO format
  if (this.isModified('date')) {
    // Validate that date is a valid Date object
    if (!(this.date instanceof Date) || isNaN(this.date.getTime())) {
      return next(new Error('Invalid date format'));
    }

    // Normalize to ISO format with UTC midnight for consistency
    const normalizedDate = new Date(this.date);
    normalizedDate.setUTCHours(0, 0, 0, 0);
    this.date = normalizedDate;
  }

  next();
});

/**
 * Unique Index on slug
 * Ensures slug uniqueness at database level for data integrity
 */
eventSchema.index({ slug: 1 }, { unique: true });

/**
 * Static Methods
 * Methods callable on the Event model itself
 */
eventSchema.statics.findBySlug = function (slug: string) {
  return this.findOne({ slug });
};

/**
 * Instance Methods
 * Methods callable on individual event documents
 */
eventSchema.methods.getPublicData = function () {
  return {
    id: this._id,
    title: this.title,
    slug: this.slug,
    description: this.description,
    overview: this.overview,
    image: this.image,
    date: this.date,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/**
 * Event Model
 * Prevents model recompilation during development hot-reloads
 */
const Event: Model<IEvent> =
  (mongoose.models.Event as Model<IEvent>) ||
  mongoose.model<IEvent>('Event', eventSchema);

export default Event;
