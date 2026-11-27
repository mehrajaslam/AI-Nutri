'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting healthier alternatives to a given food item.
 *
 * - getHealthierAlternativeSuggestions - A function that takes food item details and dietary goals as input and returns suggestions for healthier alternatives.
 * - HealthierAlternativeInput - The input type for the getHealthierAlternativeSuggestions function.
 * - HealthierAlternativeOutput - The return type for the getHealthierAlternativeSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HealthierAlternativeInputSchema = z.object({
  foodItemName: z.string().describe('The name of the food item to find healthier alternatives for.'),
  calories: z.number().describe('The calorie count of the food item.'),
  carbohydrates: z.number().describe('The carbohydrate content of the food item in grams.'),
  proteins: z.number().describe('The protein content of the food item in grams.'),
  fats: z.number().describe('The fat content of the food item in grams.'),
  fiber: z.number().describe('The fiber content of the food item in grams.'),
  sugars: z.number().describe('The sugar content of the food item in grams.'),
  dietaryGoals: z.string().describe('The user specified dietary goals e.g. weight loss, muscle gain, etc.'),
});
export type HealthierAlternativeInput = z.infer<typeof HealthierAlternativeInputSchema>;

const HealthierAlternativeOutputSchema = z.object({
  healthierAlternatives: z.array(z.string()).describe('An array of suggestions for healthier alternatives to the given food item.'),
  recommendations: z.string().describe('Recommendations on how to modify the meal to be more balanced.'),
});
export type HealthierAlternativeOutput = z.infer<typeof HealthierAlternativeOutputSchema>;

export async function getHealthierAlternativeSuggestions(input: HealthierAlternativeInput): Promise<HealthierAlternativeOutput> {
  return getHealthierAlternativeSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'healthierAlternativePrompt',
  input: {schema: HealthierAlternativeInputSchema},
  output: {schema: HealthierAlternativeOutputSchema},
  prompt: `You are a nutrition expert providing healthier alternatives and meal modification recommendations based on dietary goals.

  Based on the following food item's nutritional information and the user's dietary goals, suggest healthier alternatives and modifications to the meal.

  Food Item: {{{foodItemName}}}
  Calories: {{{calories}}} kcal
  Carbohydrates: {{{carbohydrates}}} g
  Proteins: {{{proteins}}} g
  Fats: {{{fats}}} g
  Fiber: {{{fiber}}} g
  Sugars: {{{sugars}}} g
  Dietary Goals: {{{dietaryGoals}}}

  Provide a list of healthier alternative food items and recommendations on how to modify the meal to be more balanced and aligned with their goals.
  `,
});

const getHealthierAlternativeSuggestionsFlow = ai.defineFlow(
  {
    name: 'getHealthierAlternativeSuggestionsFlow',
    inputSchema: HealthierAlternativeInputSchema,
    outputSchema: HealthierAlternativeOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      if (!output) {
        throw new Error('Model returned empty output for healthier alternative suggestions.');
      }
      return output;
    } catch (error) {
      console.error('Error in getHealthierAlternativeSuggestionsFlow:', error);
      throw error;
    }
  }
);
