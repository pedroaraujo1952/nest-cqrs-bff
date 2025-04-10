import { z } from 'zod';

export const CatBreedDTO = z.object({
  id: z.string(),
  weight: z.object({ imperial: z.string(), metric: z.string() }),
  name: z.string(),
  temperament: z.string(),
  origin: z.string(),
  country_codes: z.string(),
  country_code: z.string(),
  life_span: z.string(),
  wikipedia_url: z.string().optional(),
});

export const CatDTO = z.object({
  id: z.string(),
  url: z.string().url(),
  width: z.number(),
  height: z.number(),
  breeds: z.array(CatBreedDTO).optional(),
});

export type CatDTO = z.infer<typeof CatDTO>;
export type CatBreedDTO = z.infer<typeof CatBreedDTO>;
