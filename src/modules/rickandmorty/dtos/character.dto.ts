import { z } from 'zod';

export const CharacterDTO = z.object({
  id: z.number(),
  name: z.string(),
  status: z.string(),
  species: z.string(),
  type: z.string(),
  gender: z.string(),
  origin: z.object({
    name: z.string(),
    url: z.union([z.string().url(), z.string()]),
  }),
  location: z.object({
    name: z.string(),
    url: z.union([z.string().url(), z.string()]),
  }),
  image: z.string().url(),
  episode: z.array(z.string().url()),
  url: z.string().url(),
  created: z.string().datetime(),
});

export const CharacterPaginationDTO = z.object({
  info: z.object({
    count: z.number(),
    pages: z.number(),
    next: z.string().url().nullable(),
    prev: z.string().url().nullable(),
  }),
  results: z.array(CharacterDTO).nonempty(),
});

export type CharacterPaginationDTO = z.infer<typeof CharacterPaginationDTO>;
export type CharacterDTO = z.infer<typeof CharacterDTO>;
