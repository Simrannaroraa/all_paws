'use server';

/**
 * @fileOverview AI-powered pet care recommendations flow.
 *
 * This file defines a Genkit flow that takes pet data as input and provides personalized care recommendations.
 * - petCareAIRecommendations - A function that generates pet care recommendations.
 * - PetCareAIRecommendationsInput - The input type for the petCareAIRecommendations function.
 * - PetCareAIRecommendationsOutput - The return type for the petCareAIRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PetCareAIRecommendationsInputSchema = z.object({
  breed: z.string().describe('The breed of the pet.'),
  age: z.number().describe('The age of the pet in years.'),
  weight: z.number().describe('The weight of the pet in kilograms.'),
  activityLevel: z
    .enum(['low', 'moderate', 'high'])
    .describe('The activity level of the pet (low, moderate, or high).'),
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pet, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PetCareAIRecommendationsInput = z.infer<typeof PetCareAIRecommendationsInputSchema>;

const PetCareAIRecommendationsOutputSchema = z.object({
  feedingGuidelines: z.string().describe('Personalized feeding guidelines for the pet.'),
  exerciseTips: z.string().describe('Personalized exercise tips for the pet.'),
  potentialHealthConcerns: z
    .string()
    .describe('Potential health concerns based on the pet data.'),
});
export type PetCareAIRecommendationsOutput = z.infer<typeof PetCareAIRecommendationsOutputSchema>;

export async function petCareAIRecommendations(
  input: PetCareAIRecommendationsInput
): Promise<PetCareAIRecommendationsOutput> {
  return petCareAIRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'petCareAIRecommendationsPrompt',
  input: {schema: PetCareAIRecommendationsInputSchema},
  output: {schema: PetCareAIRecommendationsOutputSchema},
  prompt: `You are an AI expert in pet care, providing personalized recommendations based on pet data.

  Provide specific feeding guidelines, exercise tips, and potential health concerns for the pet. Consider the breed, age, weight, and activity level.

  Breed: {{{breed}}}
  Age: {{{age}}} years
  Weight: {{{weight}}} kg
  Activity Level: {{{activityLevel}}}
  Photo: {{media url=photoDataUri}}

  Provide the output in a structured format, including feedingGuidelines, exerciseTips, and potentialHealthConcerns.
  `,
});

const petCareAIRecommendationsFlow = ai.defineFlow(
  {
    name: 'petCareAIRecommendationsFlow',
    inputSchema: PetCareAIRecommendationsInputSchema,
    outputSchema: PetCareAIRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
