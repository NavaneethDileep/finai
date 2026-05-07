
'use server';

/**
 * @fileOverview AI-powered expense categorization flow.
 *
 * - categorizeExpenses - A function that categorizes expenses using AI.
 * - CategorizeExpensesInput - The input type for the categorizeExpenses function.
 * - CategorizeExpensesOutput - The return type for the categorizeExpenses function.
 */

import {z} from 'genkit';

export const CategorizeExpensesOutputSchema = z.object({
    description: z.string().describe('The description of the expense.'),
    amount: z.number().describe('The amount of the expense.'),
    category: z
      .string()
      .describe(
        'The category of the expense (food, transport, entertainment, bills, others).'
      ),
    date: z.string().describe('The date of the expense in ISO format.')
  });

export type CategorizeExpensesOutput = z.infer<typeof CategorizeExpensesOutputSchema>;
