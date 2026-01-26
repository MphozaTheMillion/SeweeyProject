'use server';
/**
 * @fileOverview An AI flow for verifying if two faces match.
 *
 * - verifyFace - A function that handles the face verification process.
 * - VerifyFaceInput - The input type for the verifyFace function.
 * - VerifyFaceOutput - The return type for the verifyFace function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyFaceInputSchema = z.object({
  originalPhotoDataUri: z
    .string()
    .describe(
      "The original ID photo of the person, as a data URI or public URL."
    ),
    verificationPhotoDataUri: z
    .string()
    .describe(
      "The new photo taken for verification, as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VerifyFaceInput = z.infer<typeof VerifyFaceInputSchema>;

const VerifyFaceOutputSchema = z.object({
  isMatch: z.boolean().describe('Whether or not the two photos are of the same person.'),
  reason: z.string().describe('A brief explanation for the decision.'),
});
export type VerifyFaceOutput = z.infer<typeof VerifyFaceOutputSchema>;

export async function verifyFace(input: VerifyFaceInput): Promise<VerifyFaceOutput> {
  return verifyFaceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyFacePrompt',
  input: {schema: VerifyFaceInputSchema},
  output: {schema: VerifyFaceOutputSchema},
  prompt: `You are a highly accurate AI-powered identity verification system. Your task is to determine if the person in the new verification photo is the same person as in the original ID photo.

Analyze the two images provided.

Original ID Photo: {{media url=originalPhotoDataUri}}
New Verification Photo: {{media url=verificationPhotoDataUri}}

Based on your analysis, set the 'isMatch' field to true if they are the same person, and false otherwise. Provide a short, one-sentence justification for your decision in the 'reason' field. Be strict in your assessment. If there are any significant doubts (e.g., different people, poor lighting, obstructions), you should return false.`,
});

const verifyFaceFlow = ai.defineFlow(
  {
    name: 'verifyFaceFlow',
    inputSchema: VerifyFaceInputSchema,
    outputSchema: VerifyFaceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
