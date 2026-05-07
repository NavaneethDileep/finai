'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized savings tips based on user spending habits and financial goals.
 *
 * The flow takes user income, expenses, and savings goals as input and returns a list of tailored savings tips.
 *
 * @interface GenerateSavingsTipsInput - The input type for the generateSavingsTips function.
 * @interface GenerateSavingsTipsOutput - The output type for the generateSavingsTips function.
 * @function generateSavingsTips - A function that calls the generateSavingsTipsFlow and returns personalized saving tips.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { CategorizeExpensesOutput } from './categorize-expenses';

const GenerateSavingsTipsInputSchema = z.object({
  income: z.number().describe("The user's monthly income."),
  expenses: z.number().describe("The user's monthly expenses."),
  savingsGoal: z.number().describe("The user's desired savings amount."),
  categorizedExpenses: z.array(z.object({
    description: z.string(),
    amount: z.number(),
    category: z.string(),
  })).describe('An array of categorized expenses for the month.'),
});

export type GenerateSavingsTipsInput = z.infer<typeof GenerateSavingsTipsInputSchema>;

const GenerateSavingsTipsOutputSchema = z.object({
  savingsTips: z.array(z.string()).describe('A list of personalized savings tips.'),
});

export type GenerateSavingsTipsOutput = z.infer<typeof GenerateSavingsTipsOutputSchema>;

export async function generateSavingsTips(input: GenerateSavingsTipsInput): Promise<GenerateSavingsTipsOutput> {
  return generateSavingsTipsFlow(input);
}

const savingsTipsPrompt = ai.definePrompt({
  name: 'savingsTipsPrompt',
  input: {schema: GenerateSavingsTipsInputSchema},
  output: {schema: GenerateSavingsTipsOutputSchema},
  prompt: `You are a personal finance advisor. A user has provided the following information:

Monthly Income: {{{income}}}
Monthly Expenses: {{{expenses}}}
Savings Goal: {{{savingsGoal}}}
Categorized Expenses:
{{#each categorizedExpenses}}
- {{this.description}} ({{this.category}}): {{this.amount}}
{{/each}}

Based on this information, and especially their spending patterns from the categorized expenses, generate a list of personalized, actionable savings tips for the user. Make the tips very specific and suggest a potential saving amount for each.

Example:
["Based on your spending, you can save ~₹800/month on food by cooking at home 2-3 times a week instead of ordering.", "Use public transport for your daily commute to save ~₹500/month on transport.", "Your entertainment spending is high. Consider sharing streaming subscriptions with friends to save ~₹400/month"]`,
});

const generateSavingsTipsFlow = ai.defineFlow(
  {
    name: 'generateSavingsTipsFlow',
    inputSchema: GenerateSavingsTipsInputSchema,
    outputSchema: GenerateSavingsTipsOutputSchema,
  },
  async input => {
    const {output} = await savingsTipsPrompt(input);
    return output!;
  }
);
