import { z } from "zod";

export const foodItemSchema = z.object({
  name: z.string().min(1, "Food name is required."),
  quantity: z.string().min(1, "Quantity is required."),
});

export const foodIntakeSchema = z.object({
  type: z.literal('food'),
  date: z.date({ required_error: "Date of entry is required." }),
  time: z.string().min(1, "Time is required."),
  food_items: z.array(foodItemSchema).min(1, "At least one food item is required."),
  associated_symptoms: z.string().optional(),
});

export const flatulenceSchema = z.object({
  type: z.literal('flatulence'),
  date: z.date({ required_error: "Date of entry is required." }),
  time: z.string().min(1, "Time is required."),
  severity: z.enum(["mild", "moderate", "severe"], {required_error: "Severity is required."}),
  associated_symptoms: z.string().optional(),
});

export const bowelHabitsSchema = z.object({
  type: z.literal('bowel'),
  date: z.date({ required_error: "Date of entry is required." }),
  time: z.string().min(1, "Time is required."),
  consistency: z.number().min(1).max(7),
  urgency: z.boolean().default(false),
  completeness: z.boolean().default(false),
});

export const entrySchema = z.discriminatedUnion("type", [
  foodIntakeSchema,
  bowelHabitsSchema,
  flatulenceSchema
]);

export const gutHealthDaySchema = z.object({
  date: z.string().describe('Date of entry (YYYY-MM-DD)'),
  flatulence: z.array(z.object({
    time: z.string().describe('Time of event (HH:MM)'),
    severity: z.enum(['mild', 'moderate', 'severe']).describe('Severity of flatulence'),
    associated_symptoms: z.array(z.string()).describe('List of associated symptoms (e.g., bloating, pain)'),
  })),
  bowel_habits: z.array(z.object({
    time: z.string().describe('Time of event (HH:MM)'),
    consistency: z.number().min(1).max(7).describe('Bristol Stool Scale (1-7)'),
    urgency: z.boolean().describe('Was there urgency?'),
    completeness: z.boolean().describe('Was evacuation complete?'),
  })),
  food_intake: z.array(
    z.object({
      time: z.string().describe('Time of consumption (HH:MM)'),
      food_items: z.array(
        z.object({
          name: z.string().describe('Name of the food item'),
          quantity: z.string().describe('Quantity of the food item (e.g., 1 cup, 100g)'),
        })
      ),
      associated_symptoms: z
        .array(z.string())
        .describe('List of associated symptoms (e.g., bloating, gas) after consuming the food'),
    })
  ),
});


export const analyzeTriggerFoodsInputSchema = z.array(gutHealthDaySchema).describe('An array of gut health data grouped by day.');

export const SuggestFoodInputSchema = z.string().describe('The partial food name to get suggestions for.');
export const SuggestFoodOutputSchema = z.array(z.string()).describe('A list of food item suggestions.');
