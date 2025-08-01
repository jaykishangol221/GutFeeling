
import type { z } from 'zod';
import type {
  foodIntakeSchema,
  bowelHabitsSchema,
  flatulenceSchema,
  entrySchema,
  analyzeTriggerFoodsInputSchema,
} from './schemas';

export type FoodIntake = z.infer<typeof foodIntakeSchema>;
export type BowelHabits = z.infer<typeof bowelHabitsSchema>;
export type Flatulence = z.infer<typeof flatulenceSchema>;

// Add id to the base Entry type
export type Entry = z.infer<typeof entrySchema> & { id: number };


export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;
