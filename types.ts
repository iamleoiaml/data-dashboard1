
export interface SalesRow {
  month: string;
  product: string;
  amount: number;
}

export interface MonthlyAggregate {
  month: string;
  totalSales: number;
  products: Record<string, number>;
}

export interface ChartData {
  month: string;
  totalSales: number;
  [product: string]: string | number;
}
