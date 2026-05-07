'use server';

/**
 * @fileOverview This file defines a Genkit flow to forecast weekly expenses using AI.
 * It takes an array of past weekly expenses as input and returns a prediction for the next week's expenses.
 *
 * @interface ForecastWeeklyExpensesInput - The input type for the forecastWeeklyExpenses function.
 * @interface ForecastWeeklyExpensesOutput - The output type for the forecastWeeklyExpenses function.
 * @function forecastWeeklyExpenses - A function that forecasts weekly expenses.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ForecastWeeklyExpensesInputSchema = z.object({
  weeklyExpenses: z
    .array(z.number())
    .describe('An array of past weekly expenses (numbers) for the last 4 weeks.'),
});
export type ForecastWeeklyExpensesInput = z.infer<typeof ForecastWeeklyExpensesInputSchema>;

const ForecastWeeklyExpensesOutputSchema = z.object({
  prediction: z.number().describe('The predicted expense for the next week.'),
  suggestion: z
    .number()
    .describe(
      'A suggested budget for the next week, calculated as 110% of the predicted expense.'
    ),
});
export type ForecastWeeklyExpensesOutput = z.infer<typeof ForecastWeeklyExpensesOutputSchema>;

export async function forecastWeeklyExpenses(
  input: ForecastWeeklyExpensesInput
): Promise<ForecastWeeklyExpensesOutput> {
  return forecastWeeklyExpensesFlow(input);
}

const forecastWeeklyExpensesPrompt = ai.definePrompt({
  name: 'forecastWeeklyExpensesPrompt',
  input: {schema: ForecastWeeklyExpensesInputSchema},
  output: {schema: ForecastWeeklyExpensesOutputSchema},
  prompt: `You are a personal finance advisor. You are provided with a list of the last 4 weekly expenses.
  Analyze the trend of these expenses. Consider the average and any upward or downward movement.
  Based on this analysis, predict the expense for the next week.
  The suggestion for the next week's budget should be 110% of your prediction to provide a safe buffer.

  Here are the weekly expenses for the last 4 weeks: {{{weeklyExpenses}}}
  
  Return your response as a JSON object with 'prediction' and 'suggestion' fields.`,
});

const forecastWeeklyExpensesFlow = ai.defineFlow(
  {
    name: 'forecastWeeklyExpensesFlow',
    inputSchema: ForecastWeeklyExpensesInputSchema,
    outputSchema: ForecastWeeklyExpensesOutputSchema,
  },
  async input => {
    // If there are no expenses, return a default forecast.
    if (input.weeklyExpenses.every(e => e === 0)) {
        return { prediction: 500, suggestion: 550 };
    }
    const {output} = await forecastWeeklyExpensesPrompt(input);
    return output!;
  }
);
