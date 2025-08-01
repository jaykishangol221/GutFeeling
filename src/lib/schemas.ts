import { z } from "zod";

export const foodItemSchema = z.object({
  name: z.string().min(1, "Food name is required."),
  quantity: z.string().min(1, "Quantity is required."),
});

export const foodIntakeSchema = z.object({
  time: z.string().min(1, "Time is required."),
  food_items: z.array(foodItemSchema).min(1, "At least one food item is required."),
  associated_symptoms: z.string().optional(),
});

export const gutHealthFormSchema = z.object({
  date: z.date({ required_error: "Date of entry is required." }),
  flatulence: z.object({
    frequency: z.coerce.number({invalid_type_error: "Must be a number"}).min(0, "Frequency must be 0 or more."),
    severity: z.enum(["mild", "moderate", "severe"], {required_error: "Severity is required."}),
    associated_symptoms: z.string().optional(),
  }),
  bowel_habits: z.object({
    frequency: z.coerce.number({invalid_type_error: "Must be a number"}).min(0, "Frequency must be 0 or more."),
    consistency: z.number().min(1).max(7),
    urgency: z.boolean().default(false),
    completeness: z.boolean().default(false),
  }),
  food_intake: z.array(foodIntakeSchema).min(1, "At least one meal is required."),
});

export type GutHealthFormValues = z.infer<typeof gutHealthFormSchema>;
