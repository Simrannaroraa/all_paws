'use server';

/**
 * @fileOverview AI-powered pet health analysis from a photo.
 *
 * This file defines a Genkit flow that takes a pet's photo and identifies potential health issues and suggests care.
 * - petPhotoHealthAnalysis - A function that analyzes a pet's photo for health insights.
 * - PetPhotoHealthAnalysisInput - The input type for the petPhotoHealthAnalysis function.
 * - PetPhotoHealthAnalysisOutput - The return type for the petPhotoHealthAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PetPhotoHealthAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pet, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PetPhotoHealthAnalysisInput = z.infer<typeof PetPhotoHealthAnalysisInputSchema>;

const PetPhotoHealthAnalysisOutputSchema = z.object({
  possibleHealthIssues: z.array(z.string()).describe('A list of potential health issues observed from the photo (e.g., skin rash, dental issue, signs of fatigue).'),
  atHomeCareSuggestions: z.array(z.string()).describe('A list of suggested at-home care actions based on the photo analysis (e.g., \'Brush coat weekly\', \'Monitor hydration\').'),
});
export type PetPhotoHealthAnalysisOutput = z.infer<typeof PetPhotoHealthAnalysisOutputSchema>;

export async function petPhotoHealthAnalysis(
  input: PetPhotoHealthAnalysisInput
): Promise<PetPhotoHealthAnalysisOutput> {
  return petPhotoHealthAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'petPhotoHealthAnalysisPrompt',
  input: {schema: PetPhotoHealthAnalysisInputSchema},
  output: {schema: PetPhotoHealthAnalysisOutputSchema},
  prompt: `You are an AI veterinary assistant. Your task is to analyze a photo of a pet and identify potential visible health issues.

  Analyze the following photo and identify any potential health concerns. Also provide simple, actionable at-home care suggestions. Do not diagnose diseases. Frame your observations as "potential issues" or "signs of".

  Photo: {{media url=photoDataUri}}

  Based on your visual analysis, provide a list of possible health issues and a list of at-home care suggestions.
  `,
});

const petPhotoHealthAnalysisFlow = ai.defineFlow(
  {
    name: 'petPhotoHealthAnalysisFlow',
    inputSchema: PetPhotoHealthAnalysisInputSchema,
    outputSchema: PetPhotoHealthAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
