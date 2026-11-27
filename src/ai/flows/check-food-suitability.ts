'use server';
/**
 * @fileOverview This file defines a Genkit flow for checking food suitability based on age.
 *
 * - checkFoodSuitability - A function that takes nutritional info and an age, and returns a suitability analysis.
 * - CheckFoodSuitabilityInput - The input type for the checkFoodSuitability function.
 * - CheckFoodSuitabilityOutput - The return type for the checkFoodSuitability function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckFoodSuitabilityInputSchema = z.object({
  foodItemName: z.string().describe('The name of the food item.'),
  calories: z.number().describe('The calorie count of the food item.'),
  carbohydrates: z.number().describe('The carbohydrate content in grams.'),
  proteins: z.number().describe('The protein content in grams.'),
  fats: z.number().describe('The fat content in grams.'),
  sugars: z.number().describe('The sugar content in grams.'),
  age: z.number().describe('The age of the person.'),
});
export type CheckFoodSuitabilityInput = z.infer<typeof CheckFoodSuitabilityInputSchema>;

const CheckFoodSuitabilityOutputSchema = z.object({
    suitability: z.enum(['Excellent', 'Good', 'With Moderation', 'Not Recommended']).describe('The suitability of the food for the given age.'),
    reasoning: z.string().describe('The reasoning behind the suitability assessment.'),
});
export type CheckFoodSuitabilityOutput = z.infer<typeof CheckFoodSuitabilityOutputSchema>;

export async function checkFoodSuitability(input: CheckFoodSuitabilityInput): Promise<CheckFoodSuitabilityOutput> {
    return checkFoodSuitabilityFlow(input);
}

const prompt = ai.definePrompt({
    name: 'checkFoodSuitabilityPrompt',
    input: {schema: CheckFoodSuitabilityInputSchema},
    output: {schema: CheckFoodSuitabilityOutputSchema},
    prompt: `You are a pediatric and adult nutritionist. Based on the nutritional information of the food item and the person's age, determine its suitability.

    Food Item: {{{foodItemName}}}
    Calories: {{{calories}}} kcal
    Carbohydrates: {{{carbohydrates}}} g
    Proteins: {{{proteins}}} g
    Fats: {{{fats}}} g
    Sugars: {{{sugars}}} g
    Age: {{{age}}} years

    Consider the typical dietary needs, restrictions, and recommendations for the provided age group. For example, high sugar might be bad for a child, high protein could be good for a teenager, and lower calories might be suitable for an older adult.

    Provide a suitability rating and a concise reasoning.`,
});

const checkFoodSuitabilityFlow = ai.defineFlow(
    {
        name: 'checkFoodSuitabilityFlow',
        inputSchema: CheckFoodSuitabilityInputSchema,
        outputSchema: CheckFoodSuitabilityOutputSchema,
    },
    async (input) => {
        try {
            const {output} = await prompt(input);
            if (!output) {
                throw new Error('Model returned empty output for food suitability check.');
            }
            return output;
        } catch (error) {
            console.error('Error in checkFoodSuitabilityFlow:', error);
            throw error;
        }
    }
);
