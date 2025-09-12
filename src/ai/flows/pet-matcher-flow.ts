
'use server';
/**
 * @fileOverview An AI-powered pet matchmaker.
 *
 * - petMatcher - A function that generates quiz questions and pet recommendations.
 * - PetMatcherInput - The input type for the petMatcher function.
 * - PetMatcherOutput - The return type for the petMatcher function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PetMatcherQuestionSchema = z.object({
  question: z.string().describe('The question to ask the user.'),
  type: z.enum(['multiple-choice', 'text']).describe('The type of input expected for the question.'),
  options: z.array(z.string()).optional().describe('A list of options for multiple-choice questions.')
});
export type PetMatcherQuestion = z.infer<typeof PetMatcherQuestionSchema>;

const PetMatcherRecommendationSchema = z.object({
    breedName: z.string().describe("The name of the suggested pet breed."),
    matchPercentage: z.number().min(0).max(100).describe("A percentage indicating how good of a match this breed is."),
    reasoning: z.string().describe("A brief explanation for why this breed is a good match.")
});
export type PetMatcherRecommendation = z.infer<typeof PetMatcherRecommendationSchema>;

const PetMatcherInputSchema = z.object({
  stage: z.enum(['get-questions', 'get-recommendations']).describe("The current stage of the matchmaking process."),
  ownerType: z.enum(['first-time', 'owner']).describe("Whether the user is a first-time pet owner or already owns a pet."),
  answers: z.array(z.object({
    question: z.string(),
    answer: z.string()
  })).optional().describe("The user's answers to the questions.")
});
export type PetMatcherInput = z.infer<typeof PetMatcherInputSchema>;

const PetMatcherOutputSchema = z.object({
  questions: z.array(PetMatcherQuestionSchema).optional().describe("A list of questions to ask the user."),
  recommendations: z.array(PetMatcherRecommendationSchema).optional().describe("A list of up to 3 pet breed recommendations based on the user's answers.")
});
export type PetMatcherOutput = z.infer<typeof PetMatcherOutputSchema>;


export async function petMatcher(input: PetMatcherInput): Promise<PetMatcherOutput> {
  return petMatcherFlow(input);
}

const prompt = ai.definePrompt({
  name: 'petMatcherPrompt',
  input: { schema: PetMatcherInputSchema },
  output: { schema: PetMatcherOutputSchema },
  prompt: `You are an AI Pet Matchmaker for an app called "All Paws".
Your goal is to suggest 3 pet breeds that would be a good match for the user based on their quiz answers.

User Type: {{{ownerType}}}

Answers:
{{#each answers}}
- Question: "{{question}}"
- Answer: "{{answer}}"
{{/each}}

Analyze the user's answers to understand their lifestyle, activity level, living situation, and preferences.
Based on this information, provide 3 breed recommendations. For each recommendation, include the breed name, a match percentage, and a short, insightful reasoning for why it's a good fit.
Consider the desired behavioral traits if the user has provided them.`
});


const petMatcherFlow = ai.defineFlow(
  {
    name: 'petMatcherFlow',
    inputSchema: PetMatcherInputSchema,
    outputSchema: PetMatcherOutputSchema,
  },
  async (input) => {
    if (input.stage === 'get-questions') {
      // In a real app, you might generate these questions dynamically.
      // For now, we'll return a static list based on owner type.
      return { questions: [] }; 
    }
    
    const { output } = await prompt(input);
    return output!;
  }
);
