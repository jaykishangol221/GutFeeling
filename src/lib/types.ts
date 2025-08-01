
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

// This represents the structure of the 'entries' table in Supabase.
// It uses specific types that align with the new, robust schema.
export type BaseEntry = {
    id: number;
    created_at?: string;
    user_id?: string;
    date: Date; // Use Date object on the client-side
    time: string;
};

// The full Entry type is a union of specific entry types,
// ensuring that fields are correctly typed based on the 'type' property.
export type Entry = BaseEntry & (
  | (Omit<FoodIntake, 'date' | 'time'> & {
      food_items: FoodItem[];
      associated_symptoms?: string[] | null;
      photo_url?: string | null;
      // Fields from other types are null
      consistency?: null;
      urgency?: null;
      completeness?: null;
      severity?: null;
    })
  | (Omit<BowelHabits, 'date' | 'time'> & {
      // Fields from other types are null
      food_items?: null;
      associated_symptoms?: null;
      photo_url?: null;
      severity?: null;
    })
  | (Omit<Flatulence, 'date' | 'time'> & {
      associated_symptoms?: string[] | null;
      // Fields from other types are null
      food_items?: null;
      photo_url?: null;
      consistency?: null;
      urgency?: null;
      completeness?: null;
    })
);


// The input type for the Genkit AI flow for analyzing trigger foods.
export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;
