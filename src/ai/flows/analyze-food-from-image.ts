'use server';
/**
 * @fileOverview AI flow for analyzing food from an image.
 *
 * analyzeFoodFromImage - Analyzes an image of food and provides nutritional information.
 * AnalyzeFoodFromImageInput - The input type for the analyzeFoodFromImage function.
 * AnalyzeFoodFromImageOutput - The return type for the analyzeFoodFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeFoodFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of food, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
});

export type AnalyzeFoodFromImageInput = z.infer<
  typeof AnalyzeFoodFromImageInputSchema
>;

const AnalyzeFoodFromImageOutputSchema = z.object({
  foodItems: z
    .array(z.string())
    .describe('List of food items identified in the image.'),
  nutritionalInformation: z
    .string()
    .describe('Detailed nutritional information for the identified food items.'),
  healthInsights: z
    .string()
    .describe('Health insights and warnings related to the food items.'),
});

export type AnalyzeFoodFromImageOutput = z.infer<
  typeof AnalyzeFoodFromImageOutputSchema
>;

export async function analyzeFoodFromImage(
  input: AnalyzeFoodFromImageInput
): Promise<AnalyzeFoodFromImageOutput> {
  return analyzeFoodFromImageFlow(input);
}

const analyzeFoodFromImagePrompt = ai.definePrompt({
  name: 'analyzeFoodFromImagePrompt',
  input: {schema: AnalyzeFoodFromImageInputSchema},
  output: {schema: AnalyzeFoodFromImageOutputSchema},
  prompt: `You are a nutritional expert. Analyze the provided image of food and provide detailed nutritional information, health insights, and warnings.

  Image: {{media url=photoDataUri}}

  Respond in markdown format.`, // Added media template
});

const analyzeFoodFromImageFlow = ai.defineFlow(
  {
    name: 'analyzeFoodFromImageFlow',
    inputSchema: AnalyzeFoodFromImageInputSchema,
    outputSchema: AnalyzeFoodFromImageOutputSchema,
  },
  async input => {
    try {
      const {output} = await analyzeFoodFromImagePrompt(input);
      if (!output) {
        throw new Error('Model returned empty output for food image analysis.');
      }
      return output;
    } catch (error) {
      console.error('Error in analyzeFoodFromImageFlow:', error);
      throw error;
    }
  }
);
