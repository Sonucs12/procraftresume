// src/ai/flows/optimize-resume.ts
'use server';

/**
 * @fileOverview This file contains the Genkit flow for the optimizeResume feature.
 *
 * - optimizeResume - A function that takes a resume as input and returns suggestions for improvement.
 * - OptimizeResumeInput - The input type for the optimizeResume function.
 * - OptimizeResumeOutput - The return type for the optimizeResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeResumeInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The text content of the resume to be optimized.'),
  jobDescription: z
    .string()
    .optional()
    .describe('Optional job description to tailor the resume to.'),
});
export type OptimizeResumeInput = z.infer<typeof OptimizeResumeInputSchema>;

const OptimizeResumeOutputSchema = z.object({
  optimizedResume: z
    .string()
    .describe('The optimized resume text with suggested improvements.'),
  suggestions: z
    .array(z.string())
    .describe('Specific suggestions for improving the resume.'),
});
export type OptimizeResumeOutput = z.infer<typeof OptimizeResumeOutputSchema>;

export async function optimizeResume(input: OptimizeResumeInput): Promise<OptimizeResumeOutput> {
  return optimizeResumeFlow(input);
}

const optimizeResumePrompt = ai.definePrompt({
  name: 'optimizeResumePrompt',
  input: {schema: OptimizeResumeInputSchema},
  output: {schema: OptimizeResumeOutputSchema},
  prompt: `You are an AI resume optimization expert. Analyze the provided resume text and provide suggestions for improvement.

Resume Text: {{{resumeText}}}

{% if jobDescription %}
Job Description: {{{jobDescription}}}

Tailor the resume to this job description.
{% endif %}

Provide an optimized version of the resume with improved wording, structure, and content based on industry best practices. Also, provide a list of specific suggestions for improvement.

Output the optimized resume and suggestions in the JSON format. Make sure to include the entire resume in the optimizedResume field, not just the changed parts.
`,
});

const optimizeResumeFlow = ai.defineFlow(
  {
    name: 'optimizeResumeFlow',
    inputSchema: OptimizeResumeInputSchema,
    outputSchema: OptimizeResumeOutputSchema,
  },
  async input => {
    const {output} = await optimizeResumePrompt(input);
    return output!;
  }
);
