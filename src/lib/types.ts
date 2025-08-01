import type { z } from 'zod';
import type {
  foodIntakeSchema,
  bowelHabitsSchema,
  flatulenceSchema,
  entrySchema,
  analyzeTriggerFoodsInputSchema,
  SuggestFoodInputSchema,
  SuggestFoodOutputSchema,
} from './schemas';

export type FoodIntake = z.infer<typeof foodIntakeSchema>;
export type BowelHabits = z.infer<typeof bowelHabitsSchema>;
export type Flatulence = z.infer<typeof flatulenceSchema>;
export type Entry = z.infer<typeof entrySchema>;

export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;

export type SuggestFoodInput = z.infer<typeof SuggestFoodInputSchema>;
export type SuggestFoodOutput = z.infer<typeof SuggestFoodOutputSchema>;
