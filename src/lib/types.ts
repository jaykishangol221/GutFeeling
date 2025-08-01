
import type { z } from 'zod';
import type {
  foodIntakeSchema,
  bowelHabitsSchema,
  flatulenceSchema,
  analyzeTriggerFoodsInputSchema,
  foodItemSchema
} from './schemas';

// Define base types from Zod schemas
export type FoodIntake = z.infer<typeof foodIntakeSchema>;
export type BowelHabits = z.infer<typeof bowelHabitsSchema>;
export type Flatulence = z.infer<typeof flatulenceSchema>;
export type FoodItem = z.infer<typeof foodItemSchema>;

// The base Entry type is a union of the different entry types, plus the ID from the database.
// This provides a single, consistent type for all entries in the application.
export type Entry = (FoodIntake | BowelHabits | Flatulence) & { id: number };

// The input type for the Genkit AI flow for analyzing trigger foods.
export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;

    