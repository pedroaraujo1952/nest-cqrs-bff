export interface ICat {
  id: string;
  url: string;
  width: number;
  height: number;
  breeds?: IBreed[];
}

interface IBreedWeight {
  imperial: string;
  metric: string;
}

export interface IBreed {
  weight: IBreedWeight;
  id: string;
  name: string;
  temperament: string;
  origin: string;
  country_codes: string;
  country_code: string;
  life_span: string;
  wikipedia_url: string;
}
