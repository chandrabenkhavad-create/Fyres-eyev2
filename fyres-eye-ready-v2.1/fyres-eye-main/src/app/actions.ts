'use server';

import { stockAlerts, type StockAlertsInput, type StockAlertsOutput } from '@/ai/flows/stock-alerts';

export async function runStockAlerts(input: StockAlertsInput): Promise<StockAlertsOutput> {
  return stockAlerts(input);
}
