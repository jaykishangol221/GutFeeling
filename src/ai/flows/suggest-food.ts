'use server';

/**
 * @fileOverview A Genkit flow for suggesting food items based on user input.
 *
 * This file defines a flow that takes a partial food name and returns a list of suggested
 * food items.
 */

import {ai} from '@/ai/genkit';
import type { SuggestFoodInput, SuggestFoodOutput } from '@/lib/types';
import { SuggestFoodInputSchema, SuggestFoodOutputSchema } from '@/lib/schemas';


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
