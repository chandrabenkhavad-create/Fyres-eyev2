// Stock alerts
'use server';
/**
 * @fileOverview A stock alerts AI agent.
 *
 * - stockAlerts - A function that sends email alerts when stocks meeting certain logic are detected.
 * - StockAlertsInput - The input type for the stockAlerts function.
 * - StockAlertsOutput - The return type for the stockAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StockAlertsInputSchema = z.object({
  stockData: z.string().describe('The real-time stock data in JSON format.'),
  logic: z.string().describe('The custom logic to be applied to the stock data.'),
  email: z.string().email().describe('The user email address to send alerts to.'),
});
export type StockAlertsInput = z.infer<typeof StockAlertsInputSchema>;

const StockAlertsOutputSchema = z.object({
  alertSent: z.boolean().describe('Whether an alert email was sent.'),
  reason: z.string().describe('The reason for sending or not sending the alert.'),
});
export type StockAlertsOutput = z.infer<typeof StockAlertsOutputSchema>;

export async function stockAlerts(input: StockAlertsInput): Promise<StockAlertsOutput> {
  return stockAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'stockAlertsPrompt',
  input: {schema: StockAlertsInputSchema},
  output: {schema: StockAlertsOutputSchema},
  prompt: `You are an expert financial analyst specializing in stock market alerts.

You will receive real-time stock data and custom logic to evaluate.
Your task is to determine if an alert should be sent to the user based on whether the stock data meets the provided logic.

Stock Data: {{{stockData}}}
Logic: {{{logic}}}
Email: {{{email}}}

Consider these factors before sending an alert:
- The logic must be clearly met by the stock data.
- If the logic is vague or contains errors, do not send the alert.
- Ensure the stock data is relevant to the logic.

If an alert should be sent, set alertSent to true and provide a clear reason. Otherwise, set alertSent to false and explain why the alert was not sent.

Output in JSON format:
{
  "alertSent": boolean,
  "reason": string
}`,
});

const stockAlertsFlow = ai.defineFlow(
  {
    name: 'stockAlertsFlow',
    inputSchema: StockAlertsInputSchema,
    outputSchema: StockAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
