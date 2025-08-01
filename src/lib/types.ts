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
    type: 'food' | 'bowel' | 'flatulence';
};

export type FoodEntry = BaseEntry & Omit<FoodIntake, 'date' | 'time'> & {
    type: 'food';
    food_items: FoodItem[];
    associated_symptoms?: string[] | null;
    photo_url?: string | null;
};

export type BowelEntry = BaseEntry & Omit<BowelHabits, 'date' | 'time'> & {
    type: 'bowel';
};

export type FlatulenceEntry = BaseEntry & Omit<Flatulence, 'date' | 'time'> & {
    type: 'flatulence';
    associated_symptoms?: string[] | null;
};

// The full Entry type is a union of specific entry types,
// ensuring that fields are correctly typed based on the 'type' property.
export type Entry = FoodEntry | BowelEntry | FlatulenceEntry;


// The input type for the Genkit AI flow for analyzing trigger foods.
export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;
