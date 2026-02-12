export interface PriceData {
  id: string;
  symbol: string;
  name: string;
  price: number;         // precio actual
  changePercent: number; // variación porcentual (+/-)
  timestamp: number;     // marca de tiempo
}

