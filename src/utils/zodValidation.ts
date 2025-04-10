import { map, Observable } from 'rxjs';
import { z, ZodSchema } from 'zod';

export const zodValidation =
  <T extends ZodSchema>(schema: T) =>
  (source: Observable<unknown>): Observable<z.infer<T>> =>
    source.pipe(map((obj) => schema.parse(obj) as z.infer<T>));
