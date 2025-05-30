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
    .describe('The optimized resume as a well-formatted HTML string.'),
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

Resume Text:
{{{resumeText}}}

{{#if jobDescription}}
Job Description:
{{{jobDescription}}}

Tailor the resume to this job description.
{{/if}}

Provide an optimized version of the resume. The \`optimizedResume\` field in the output JSON MUST be a well-formatted HTML string.
This HTML string should preserve or create appropriate structural elements such as headings (e.g., \`<h1>\`, \`<h2>\`, \`<h3>\`), paragraphs (\`<p>\`), unordered lists (\`<ul><li>...</li></ul>\`), ordered lists (\`<ol><li>...</li></ol>\`), bold text (\`<strong>...</strong>\`), italic text (\`<em>...</em>\`), and line breaks (\`<br />\` where appropriate inside paragraphs or for addresses).
If the content suggests a tabular structure (e.g., for skills or experience that fits a grid), use simple HTML table structures (\`<table><thead><tr><th>...</th></tr></thead><tbody><tr><td>...</td></tr></tbody></table>\`).
Ensure all text content within the HTML is properly structured (e.g., text nodes within paragraph or list item tags, not loose in the main body).
The generated HTML should be suitable for direct injection into a contentEditable div.

Also, provide a list of specific, actionable suggestions for improving the resume in the \`suggestions\` array field.

Output the final result strictly in the JSON format as defined by the output schema. Ensure the \`optimizedResume\` field contains the complete HTML of the optimized resume, not just fragments or plain text.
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

