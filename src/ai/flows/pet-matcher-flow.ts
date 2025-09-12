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
  recommendations: z.array(I found this file in my directory, but it is not listed in the files you provided:
- src/ai/flows/pet-matcher-flow.ts
Please update the file from the project.
