import mongoose, { Document, Model, Schema } from 'mongoose';

/**
 * User Document Interface
 * Defines the structure of a User document in MongoDB
 */
export interface IUser extends Document {
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User Schema Definition
 * Defines the structure and validation rules for User documents
 */
const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

/**
 * Indexes for better query performance
 */
userSchema.index({ email: 1 }); // Index on email for faster lookups

/**
 * Instance Methods
 * Methods that can be called on individual user documents
 */
userSchema.methods.getPublicProfile = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    createdAt: this.createdAt,
  };
};

/**
 * Static Methods
 * Methods that can be called on the User model itself
 */
userSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * User Model
 * Prevents model recompilation during development hot reloads
 */
const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>('User', userSchema);

export default User;
