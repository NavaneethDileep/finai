'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a personalized savings plan to meet a specific financial goal.
 *
 * @interface GenerateGoalSuggestionsInput - The input type for the generateGoalSuggestions function.
 * @interface GenerateGoalSuggestionsOutput - The output type for the generateGoalSuggestions function.
 * @function generateGoalSuggestions - A function that calls the generateGoalSuggestionsFlow and returns a personalized savings plan.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateGoalSuggestionsInputSchema = z.object({
  currentSavings: z.number().describe("The user's current savings amount."),
  targetSavings: z.number().describe("The user's target savings goal amount."),
  monthsToGoal: z.number().describe('The number of months the user wants to take to reach the goal.'),
  income: z.number().describe("The user's monthly income."),
  categorizedExpenses: z.array(z.object({
    description: z.string(),
    amount: z.number(),
    category: z.string(),
  })).describe('An array of categorized expenses for the month.'),
});

export type GenerateGoalSuggestionsInput = z.infer<typeof GenerateGoalSuggestionsInputSchema>;

const GenerateGoalSuggestionsOutputSchema = z.object({
  requiredMonthlySavings: z.number().describe('The calculated required monthly savings to meet the goal.'),
  suggestions: z.array(z.string()).describe('A list of personalized suggestions to achieve the required monthly savings.'),
  isAchievable: z.boolean().describe('Whether the goal is achievable within the given timeframe based on income and expenses.'),
});

export type GenerateGoalSuggestionsOutput = z.infer<typeof GenerateGoalSuggestionsOutputSchema>;

export async function generateGoalSuggestions(input: GenerateGoalSuggestionsInput): Promise<GenerateGoalSuggestionsOutput> {
  return generateGoalSuggestionsFlow(input);
}

const goalSuggestionsPrompt = ai.definePrompt({
  name: 'goalSuggestionsPrompt',
  input: { schema: GenerateGoalSuggestionsInputSchema },
  output: { schema: GenerateGoalSuggestionsOutputSchema },
  prompt: `You are a financial planner. A user wants to reach a savings goal.

Current financial situation:
- Monthly Income: {{{income}}}
- Current Savings: {{{currentSavings}}}
- Categorized Expenses:
{{#each categorizedExpenses}}
  - {{this.description}} ({{this.category}}): {{this.amount}}
{{/each}}

Goal:
- Target Savings: {{{targetSavings}}}
- Timeframe: {{{monthsToGoal}}} months

First, calculate the required monthly savings. The formula is (Target Savings - Current Savings) / Timeframe.
Let's call the total expenses from the categorized list 'totalMonthlyExpenses'.
Let's call the user's disposable income 'disposableIncome', calculated as (Monthly Income - totalMonthlyExpenses).

If the 'requiredMonthlySavings' is greater than the 'disposableIncome', the goal is not achievable. Set 'isAchievable' to false.

Based on the user's spending habits from their categorized expenses, provide a list of specific, actionable suggestions to help them free up enough money to meet their 'requiredMonthlySavings'. Each suggestion should include a realistic amount that could be saved.

Example output if achievable:
{
  "requiredMonthlySavings": 2000,
  "suggestions": [
    "Reduce your 'Food' spending by cooking more meals at home.",
    "Cut your 'Entertainment' budget by opting for free events.",
    "Save on 'Transport' by using a monthly bus pass."
  ],
  "isAchievable": true
}

Example output if not achievable:
{
  "requiredMonthlySavings": 5000,
  "suggestions": [
    "Your goal is very ambitious. To make it achievable, consider extending your timeframe.",
    "Reducing your 'Food' spending is a good start, but won't be enough.",
    "Look for ways to increase your monthly income to bridge the gap."
  ],
  "isAchievable": false
}

Now, generate the response for the user.`,
});

const generateGoalSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateGoalSuggestionsFlow',
    inputSchema: GenerateGoalSuggestionsInputSchema,
    outputSchema: GenerateGoalSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await goalSuggestionsPrompt(input);
    return output!;
  }
);
