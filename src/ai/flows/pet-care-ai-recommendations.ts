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
  nutritionPlan: z.string().describe('Personalized nutrition plan for the pet.'),
  exercisePlan: z.string().describe('Personalized exercise plan for the pet.'),
  routineCarePlan: z
    .string()
    .describe('Personalized routine care suggestions (e.g., grooming, dental).'),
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
  prompt: `You are an AI expert in pet care, providing a personalized health plan based on pet data.

  Based on the pet's details, create a detailed and actionable health plan.

  Breed: {{{breed}}}
  Age: {{{age}}} years
  Weight: {{{weight}}} kg
  Activity Level: {{{activityLevel}}}
  Photo: {{media url=photoDataUri}}

  Provide the output in a structured format with three sections:
  1.  **Nutrition Plan:** Specific food recommendations, portion sizes, and feeding schedule.
  2.  **Exercise Plan:** Recommended daily activities, duration, and intensity.
  3.  **Routine Care Plan:** Suggestions for grooming, dental care, and regular check-ups.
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
