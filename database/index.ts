/**
 * Database Layer - Central Export Point
 *
 * This file serves as the main entry point for all database models and types.
 * It uses named exports for clarity and prevents circular import issues.
 *
 * Import Strategy:
 * - Models are exported individually to allow tree-shaking
 * - TypeScript interfaces are exported as types for compile-time checking
 * - No circular imports: this file only exports, never imports from other parts of the app
 *
 * Usage:
 * ```typescript
 * // Import models
 * import { Event, Booking } from '@/database';
 *
 * // Import types
 * import type { IEvent, IBooking } from '@/database';
 *
 * // Or import both together
 * import { Event, type IEvent } from '@/database';
 * ```
 */

// Export Event model and its TypeScript interface
export { default as Event } from './event.model';
export type { IEvent } from './event.model';

// Export Booking model and its TypeScript interface
export { default as Booking } from './booking.model';
export type { IBooking } from './booking.model';

/**
 * Best Practices:
 *
 * 1. Always use named exports for clarity
 * 2. Export types separately using 'type' keyword for type-only imports
 * 3. This prevents circular dependencies by keeping exports one-way
 * 4. Allows for tree-shaking and better bundle optimization
 * 5. Makes imports explicit and self-documenting
 */
