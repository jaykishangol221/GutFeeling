'use server';

/**
 * @fileOverview A Genkit flow for suggesting food items based on user input.
 *
 * This file defines a flow that takes a partial food name and returns a list of suggested
 * food items.
 *
 * @exports {
 *   suggestFood: (input: SuggestFoodInput) => Promise<SuggestFoodOutput>;
 *   SuggestFoodInput: type
 *   SuggestFoodOutput: type
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SuggestFoodInputSchema = z.string().describe('The partial food name to get suggestions for.');
export type SuggestFoodInput = z.infer<typeof SuggestFoodInputSchema>;

export const SuggestFoodOutputSchema = z.array(z.string()).describe('A list of food item suggestions.');
export type SuggestFoodOutput = z.infer<typeof SuggestFoodOutputSchema>;

const suggestFoodPrompt = ai.definePrompt({
    name: 'suggestFoodPrompt',
    input: { schema: SuggestFoodInputSchema },
    output: { schema: SuggestFoodOutputSchema },
    prompt: `You are a helpful nutrition assistant. A user is typing a food into a form. 
    
    Given the user's partial input, provide a list of 5 common food items that start with or are related to the input.
    Only return the list of food names. Do not include any other text or formatting.
    
    User Input: {{{prompt}}}`
});

const suggestFoodFlow = ai.defineFlow(
  {
    name: 'suggestFoodFlow',
    inputSchema: SuggestFoodInputSchema,
    outputSchema: SuggestFoodOutputSchema,
  },
  async (input) => {
    if (!input) {
      return [];
    }
    const { output } = await suggestFoodPrompt(input);
    return output!;
  }
);

export async function suggestFood(input: SuggestFoodInput): Promise<SuggestFoodOutput> {
  return suggestFoodFlow(input);
}
