'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing potential trigger foods based on user-provided data.
 *
 * The flow takes an array of gut health entries as input, analyzes the correlation between food intake and symptoms,
 * and identifies potential trigger foods along with explanations.
 *
 * @exports {
 *   analyzeTriggerFoods: (input: AnalyzeTriggerFoodsInput) => Promise<AnalyzeTriggerFoodsOutput>;
 *   AnalyzeTriggerFoodsInput: type
 *   AnalyzeTriggerFoodsOutput: type
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GutHealthEntrySchema = z.object({
  date: z.string().describe('Date of entry (YYYY-MM-DD)'),
  flatulence: z.object({
    frequency: z.number().describe('Number of times experiencing flatulence'),
    severity: z.enum(['mild', 'moderate', 'severe']).describe('Severity of flatulence'),
    associated_symptoms: z.array(z.string()).describe('List of associated symptoms (e.g., bloating, pain)'),
  }),
  bowel_habits: z.object({
    frequency: z.number().describe('Number of bowel movements'),
    consistency: z.number().min(1).max(7).describe('Bristol Stool Scale (1-7)'),
    urgency: z.boolean().describe('Was there urgency?'),
    completeness: z.boolean().describe('Was evacuation complete?'),
  }),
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

const AnalyzeTriggerFoodsInputSchema = z.array(GutHealthEntrySchema).describe('An array of gut health entries.');
export type AnalyzeTriggerFoodsInput = z.infer<typeof AnalyzeTriggerFoodsInputSchema>;

const AnalyzeTriggerFoodsOutputSchema = z.array(
  z.object({
    foodItem: z.string().describe('The name of the potential trigger food.'),
    reasoning: z.string().describe('Explanation of why the food is considered a potential trigger.'),
  })
);
export type AnalyzeTriggerFoodsOutput = z.infer<typeof AnalyzeTriggerFoodsOutputSchema>;

const analyzeTriggerFoodsPrompt = ai.definePrompt({
  name: 'analyzeTriggerFoodsPrompt',
  input: {schema: AnalyzeTriggerFoodsInputSchema},
  output: {schema: AnalyzeTriggerFoodsOutputSchema},
  prompt: `Given the following gut health data, analyze the correlation between food intake and reported symptoms to identify potential trigger foods. Provide a clear explanation of why each food is flagged as a potential trigger, using chain of thought reasoning.

Gut Health Data:
{{#each this}}
  Date: {{date}}
  Flatulence: Frequency={{flatulence.frequency}}, Severity={{flatulence.severity}}, Symptoms={{flatulence.associated_symptoms}}
  Bowel Habits: Frequency={{bowel_habits.frequency}}, Consistency={{bowel_habits.consistency}}, Urgency={{bowel_habits.urgency}}, Completeness={{bowel_habits.completeness}}
  Food Intake:
  {{#each food_intake}}
    Time: {{time}}
    Food Items: {{#each food_items}}{{name}} ({{quantity}}){{#unless @last}}, {{/unless}}{{/each}}
    Symptoms: {{associated_symptoms}}
  {{/each}}
{{/each}}

Potential Trigger Foods and Reasoning:`,
});

const analyzeTriggerFoodsFlow = ai.defineFlow(
  {
    name: 'analyzeTriggerFoodsFlow',
    inputSchema: AnalyzeTriggerFoodsInputSchema,
    outputSchema: AnalyzeTriggerFoodsOutputSchema,
  },
  async input => {
    const {output} = await analyzeTriggerFoodsPrompt(input);
    return output!;
  }
);

export async function analyzeTriggerFoods(input: AnalyzeTriggerFoodsInput): Promise<AnalyzeTriggerFoodsOutput> {
  return analyzeTriggerFoodsFlow(input);
}
