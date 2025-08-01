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
import { analyzeTriggerFoodsInputSchema } from '@/lib/schemas';


export type AnalyzeTriggerFoodsInput = z.infer<typeof analyzeTriggerFoodsInputSchema>;

const AnalyzeTriggerFoodsOutputSchema = z.array(
  z.object({
    foodItem: z.string().describe('The name of the potential trigger food.'),
    reasoning: z.string().describe('Explanation of why the food is considered a potential trigger.'),
  })
);
export type AnalyzeTriggerFoodsOutput = z.infer<typeof AnalyzeTriggerFoodsOutputSchema>;

const analyzeTriggerFoodsPrompt = ai.definePrompt({
  name: 'analyzeTriggerFoodsPrompt',
  input: {schema: analyzeTriggerFoodsInputSchema},
  output: {schema: AnalyzeTriggerFoodsOutputSchema},
  prompt: `Given the following gut health data, analyze the correlation between food intake and reported symptoms to identify potential trigger foods. Provide a clear explanation of why each food is flagged as a potential trigger, using chain of thought reasoning.

Gut Health Data (grouped by day):
{{#each this}}
  Date: {{date}}
  
  Food Intake:
  {{#if food_intake}}
    {{#each food_intake}}
      - Time: {{time}}, Food: {{#each food_items}}{{name}} ({{quantity}}){{#unless @last}}, {{/unless}}{{/each}}, Symptoms: {{#if associated_symptoms}}{{#each associated_symptoms}}{{.}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}
    {{/each}}
  {{else}}
    No food recorded.
  {{/if}}

  Flatulence Events:
  {{#if flatulence}}
    {{#each flatulence}}
      - Time: {{time}}, Severity: {{severity}}, Symptoms: {{#if associated_symptoms}}{{#each associated_symptoms}}{{.}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}
    {{/each}}
  {{else}}
    No flatulence events recorded.
  {{/if}}
  
  Bowel Movements:
  {{#if bowel_habits}}
    {{#each bowel_habits}}
      - Time: {{time}}, Consistency: {{consistency}}, Urgency: {{urgency}}, Completeness: {{completeness}}
    {{/each}}
  {{else}}
    No bowel movements recorded.
  {{/if}}
{{/each}}

Potential Trigger Foods and Reasoning:`,
});

const analyzeTriggerFoodsFlow = ai.defineFlow(
  {
    name: 'analyzeTriggerFoodsFlow',
    inputSchema: analyzeTriggerFoodsInputSchema,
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
