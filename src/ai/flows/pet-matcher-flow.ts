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
  recommendations: z.array(PetMatcherRecommendationSchema).optional().describe("A list of 3 pet breed recommendations.")
});
export type PetMatcherOutput = z.infer<typeof PetMatcherOutputSchema>;


export async function petMatcher(input: PetMatcherInput): Promise<PetMatcherOutput> {
  return petMatcherFlow(input);
}


const generateQuestionsPrompt = ai.definePrompt({
    name: 'petMatcherQuestionPrompt',
    input: { schema: PetMatcherInputSchema },
    output: { schema: z.object({ questions: z.array(PetMatcherQuestionSchema) }) },
    prompt: `You are an expert pet matchmaker AI. Your goal is to generate a short quiz to help a user find the perfect pet.

The user is a '{{ownerType}}'.

{{#if (eq ownerType 'first-time')}}
Generate 4-5 lifestyle questions to understand their living situation, activity level, and what they are looking for in a pet. Always include the question "Do you want a cat or a dog?".
Make the questions multiple-choice where appropriate.
{{/if}}

{{#if (eq ownerType 'owner')}}
Generate 4-5 questions to understand their current pet and what they are looking for in a new companion.
Start by asking if they have a 'Cat' or a 'Dog'.
Then, ask about their current pet's temperament and energy level.
Ask if the current pet has any allergies or health issues, but make it clear this is optional.
Always include the question "Do you want a cat or a dog?".
Make the questions multiple-choice where appropriate.
{{/if}}

Generate the questions.
`
});


const generateRecommendationsPrompt = ai.definePrompt({
    name: 'petMatcherRecommendationPrompt',
    input: { schema: PetMatcherInputSchema },
    output: { schema: z.object({ recommendations: z.array(PetMatcherRecommendationSchema) }) },
    prompt: `You are an expert pet matchmaker AI. Based on the user's answers to the quiz, you will recommend 3 pet breeds that would be a great fit for them.

The user is a '{{ownerType}}'.

Here are their answers:
{{#each answers}}
Q: {{question}}
A: {{answer}}
{{/each}}

Based on these answers, provide 3 pet breed recommendations. For each recommendation, provide the breed name, a match percentage, and a brief reasoning.
`
});


const petMatcherFlow = ai.defineFlow(
  {
    name: 'petMatcherFlow',
    inputSchema: PetMatcherInputSchema,
    outputSchema: PetMatcherOutputSchema,
  },
  async (input) => {
    if (input.stage === 'get-questions') {
        const { output } = await generateQuestionsPrompt(input);
        return output || { questions: [] };
    } else if (input.stage === 'get-recommendations') {
        const { output } = await generateRecommendationsPrompt(input);
        return output || { recommendations: [] };
    }
    
    return {};
  }
);
