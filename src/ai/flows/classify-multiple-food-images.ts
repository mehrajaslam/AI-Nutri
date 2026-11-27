'use server';
/**
 * @fileOverview This file defines a Genkit flow for classifying multiple food images
 * and providing nutritional analysis for each item.
 *
 * - classifyMultipleFoodImages - An async function that takes an array of image data URIs
 *   as input, classifies each food item in the images, and returns an array of
 *   nutritional analysis results.
 * - ClassifyMultipleFoodImagesInput - The input type for the classifyMultipleFoodImages function,
 *   which is an array of image data URIs.
 * - ClassifyMultipleFoodImagesOutput - The output type for the classifyMultipleFoodImages function,
 *   which is an array of nutritional analysis results.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyMultipleFoodImagesInputSchema = z.array(
  z
    .string()
    .describe(
      'A photo of a food item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // per doc, describe data uris this way
    )
);
export type ClassifyMultipleFoodImagesInput = z.infer<typeof ClassifyMultipleFoodImagesInputSchema>;

const NutritionalAnalysisSchema = z.object({
  foodItem: z.string().describe('The identified food item.'),
  calories: z.number().describe('The number of calories in the food item.'),
  carbohydrates: z.number().describe('The amount of carbohydrates in the food item (in grams).'),
  proteins: z.number().describe('The amount of proteins in the food item (in grams).'),
  fats: z.number().describe('The amount of fats in the food item (in grams).'),
  fiber: z.number().describe('The amount of fiber in the food item (in grams).'),
  sugars: z.number().describe('The amount of sugars in the food item (in grams).'),
  servingSize: z.string().describe('The recommended serving size for the food item.'),
  healthScore: z.number().describe('A health score for the food item (out of 100).'),
  recommendations: z.string().describe('Health recommendations related to the food item.'),
});

const ClassifyMultipleFoodImagesOutputSchema = z.array(NutritionalAnalysisSchema);
export type ClassifyMultipleFoodImagesOutput = z.infer<typeof ClassifyMultipleFoodImagesOutputSchema>;

export async function classifyMultipleFoodImages(
  input: ClassifyMultipleFoodImagesInput
): Promise<ClassifyMultipleFoodImagesOutput> {
  return classifyMultipleFoodImagesFlow(input);
}

const classifyFoodImagePrompt = ai.definePrompt({
  name: 'classifyFoodImagePrompt',
  input: {schema: z.object({photoDataUri: z.string()})},
  output: {schema: NutritionalAnalysisSchema},
  prompt: `You are an AI assistant specialized in analyzing food images and providing nutritional information.

  Analyze the provided food image and extract the following nutritional details:

  - Food Item: Identify the food item in the image.
  - Calories: Estimate the number of calories in the food item.
  - Carbohydrates: Estimate the amount of carbohydrates in the food item (in grams).
  - Proteins: Estimate the amount of proteins in the food item (in grams).
  - Fats: Estimate the amount of fats in the food item (in grams).
  - Fiber: Estimate the amount of fiber in the food item (in grams).
  - Sugars: Estimate the amount of sugars in the food item (in grams).
  - Serving Size: Suggest a reasonable serving size for the food item.
  - Health Score: Provide a health score for the food item (out of 100).
  - Recommendations: Give brief health recommendations related to the food item.

  Here is the food image: {{media url=photoDataUri}}

  Please provide the nutritional details in a structured format.
  Remember to make educated guesses for portion sizes and nutritional values based on the image.
  If the picture is not a food item, mark the food item as 'Not a food item' and fill nutritional values with 0.
  `
});

const classifyMultipleFoodImagesFlow = ai.defineFlow(
  {
    name: 'classifyMultipleFoodImagesFlow',
    inputSchema: ClassifyMultipleFoodImagesInputSchema,
    outputSchema: ClassifyMultipleFoodImagesOutputSchema
  },
  async (input) => {
    try {
      const results = await Promise.all(
        input.map(async (photoDataUri, index) => {
          try {
            const result = await classifyFoodImagePrompt({ photoDataUri });
            if (!result.output) {
              throw new Error(`Model returned empty output for image index ${index}.`);
            }
            return result.output;
          } catch (error) {
            console.error(`Error classifying food image at index ${index}:`, error);
            throw error;
          }
        })
      );
      return results;
    } catch (error) {
      console.error('Error in classifyMultipleFoodImagesFlow:', error);
      throw error;
    }
  }
);
