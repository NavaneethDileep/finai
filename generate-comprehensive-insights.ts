
'use server';

/**
 * @fileOverview AI flow to generate comprehensive financial insights and suggestions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ComprehensiveInsightsInputSchema = z.object({
  income: z.number(),
  expenses: z.number(),
  categories: z.record(z.number()),
  history: z.array(z.object({
    month: z.string(),
    expenses: z.number()
  })).optional()
});

const ComprehensiveInsightsOutputSchema = z.object({
  insights: z.array(z.string()),
  suggestions: z.array(z.string()),
  trends: z.string()
});

export async function generateComprehensiveInsights(input: z.infer<typeof ComprehensiveInsightsInputSchema>) {
  return generateComprehensiveInsightsFlow(input);
}

const comprehensiveInsightsPrompt = ai.definePrompt({
  name: 'comprehensiveInsightsPrompt',
  input: { schema: ComprehensiveInsightsInputSchema },
  output: { schema: ComprehensiveInsightsOutputSchema },
  prompt: `You are a professional financial analyst. Analyze the following user data:
  Income: {{{income}}}
  Total Expenses: {{{expenses}}}
  Category Breakdown: {{{categories}}}
  Recent History: {{{history}}}

  Provide exactly:
  1. 3-4 professional insights (e.g., "Food expenses are 40% of your income").
  2. 3 actionable suggestions (e.g., "Reduce entertainment by 10% to save ₹500").
  3. A short summary of the spending trend.

  Return as a JSON object with 'insights', 'suggestions', and 'trends'.`
});

const generateComprehensiveInsightsFlow = ai.defineFlow(
  {
    name: 'generateComprehensiveInsightsFlow',
    inputSchema: ComprehensiveInsightsInputSchema,
    outputSchema: ComprehensiveInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await comprehensiveInsightsPrompt(input);
    return output!;
  }
);
