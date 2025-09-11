'use server';
/**
 * @fileOverview An AI-powered community post generator.
 *
 * - generateCommunityPost - A function that creates a creative post for the community forum.
 * - GenerateCommunityPostOutput - The return type for the generateCommunityPost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCommunityPostOutputSchema = z.object({
  postContent: z.string().describe("A creative and engaging community post about pets, asking a question to the community."),
});
export type GenerateCommunityPostOutput = z.infer<typeof GenerateCommunityPostOutputSchema>;

export async function generateCommunityPost(): Promise<GenerateCommunityPostOutput> {
  return generateCommunityPostFlow();
}

const prompt = ai.definePrompt({
  name: 'generateCommunityPostPrompt',
  output: { schema: GenerateCommunityPostOutputSchema },
  prompt: `You are an AI assistant for a pet-lover's social media app called "All Paws".
  Your task is to generate a short, creative, and engaging post for the community forum.
  The post should be about the joy of owning a pet (a cat or a dog).
  It must end with a fun, open-ended question to encourage comments and interaction from other users.
  The tone should be friendly, warm, and positive.
  Do not include hashtags.
  Generate one post.
`
});


const generateCommunityPostFlow = ai.defineFlow(
  {
    name: 'generateCommunityPostFlow',
    outputSchema: GenerateCommunityPostOutputSchema,
  },
  async () => {
    const { output } = await prompt({});
    return output!;
  }
);
