export interface IPaginate<T> extends IFindAndCount<T> {
  perPage: number;
}

export interface IFindAndCount<T> {
  data: T[];
  total: number;
}
