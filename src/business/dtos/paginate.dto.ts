export interface IPaginate<T> {
  data: T[];
  total: number;
  perPage: number;
}
