
import type { z } from 'zod';
import type {
  foodIntakeSchema,
  bowelHabitsSchema,
  flatulenceSchema,
  analyzeTriggerFoodsInputSchema,
} from './schemas';

export type FoodIntake = z.infer<typeof foodIntakeSchema>;
export type BowelHabits = z.infer<typeof bowelHabitsSchema>;
export type Flatulence = z.infer<typeof flatulenceSchema>;

// The base Entry type is a union of the different entry types, plus the ID from the database.
export type Entry = (FoodIntake | BowelHabits | Flatulence) & { id: number };


export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;
