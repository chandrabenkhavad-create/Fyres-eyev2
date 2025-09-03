export interface Stock {
  id: string;
  time: string;
  symbol: string;
  ltp: number;
  change: number;
  relVolume: number;
  oneMinChange: number;
  volume: number;
  close: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  upperCircuit: number;
  lowerCircuit: number;
}
