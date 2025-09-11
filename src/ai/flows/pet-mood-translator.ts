'use server';

/**
 * @fileOverview Translates a pet's mood from a photo.
 *
 * - petMoodTranslator - A function that handles the pet mood translation process.
 * - PetMoodTranslatorInput - The input type for the petMoodTranslator function.
 * - PetMoodTranslatorOutput - The return type for the petMoodTranslator function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PetMoodTranslatorInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pet, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PetMoodTranslatorInput = z.infer<typeof PetMoodTranslatorInputSchema>;

const PetMoodTranslatorOutputSchema = z.object({
  mood: z.string().describe('The mood of the pet based on the photo.'),
  insights: z
    .string()
    .describe('Insights into the pet\'s emotional state based on the mood.'),
});
export type PetMoodTranslatorOutput = z.infer<typeof PetMoodTranslatorOutputSchema>;

export async function petMoodTranslator(
  input: PetMoodTranslatorInput
): Promise<PetMoodTranslatorOutput> {
  return petMoodTranslatorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'petMoodTranslatorPrompt',
  input: {schema: PetMoodTranslatorInputSchema},
  output: {schema: PetMoodTranslatorOutputSchema},
  prompt: `You are an AI pet mood translator. You will analyze the photo of the pet and determine its mood and provide insights into its emotional state.

  Photo: {{media url=photoDataUri}}
  \n  Respond in the following JSON format:
  {
    "mood": "Mood of the pet",
    "insights": "Insights into the pet's emotional state based on the mood"
  }`,
});

const petMoodTranslatorFlow = ai.defineFlow(
  {
    name: 'petMoodTranslatorFlow',
    inputSchema: PetMoodTranslatorInputSchema,
    outputSchema: PetMoodTranslatorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
