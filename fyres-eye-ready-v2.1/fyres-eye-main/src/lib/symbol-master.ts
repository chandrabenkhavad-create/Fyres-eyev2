// This is a mock implementation of the Fyers Symbol Master.
// In a real application, you would download this JSON from Fyers
// and cache it.

export interface SymbolMaster {
  symbol: string;
  description: string;
  fyToken: string;
}

const mockSymbolMaster: SymbolMaster[] = [
    { symbol: "NSE:SBIN-EQ", description: "STATE BANK OF INDIA", fyToken: "10116" },
    { symbol: "NSE:RELIANCE-EQ", description: "RELIANCE INDUSTRIES", fyToken: "10794" },
    { symbol: "NSE:TCS-EQ", description: "TATA CONSULTANCY", fyToken: "11536" },
    { symbol: "NSE:HDFCBANK-EQ", description: "HDFC BANK", fyToken: "10007" },
    { symbol: "NSE:INFY-EQ", description: "INFOSYS", fyToken: "10243" },
    { symbol: "NSE:ICICIBANK-EQ", description: "ICICI BANK", fyToken: "10012" },
    { symbol: "NSE:HINDUNILVR-EQ", description: "HINDUSTAN UNILEVER", fyToken: "10204" },
    { symbol: "NSE:KOTAKBANK-EQ", description: "KOTAK MAHINDRA BANK", fyToken: "10366" },
    { symbol: "NSE:BAJFINANCE-EQ", description: "BAJAJ FINANCE", fyToken: "11723" },
    { symbol: "NSE:BHARTIARTL-EQ", description: "BHARTI AIRTEL", fyToken: "11984" },
];

export const getSymbols = (): SymbolMaster[] => {
  return mockSymbolMaster;
};

export const getSymbolList = (): string[] => {
    return mockSymbolMaster.map(s => s.symbol);
}
