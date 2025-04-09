import { map, Observable } from 'rxjs';
import { z, ZodSchema } from 'zod';

export const zodValidation =
  <T extends ZodSchema>(schema: T) =>
  (source: Observable<unknown>): Observable<z.infer<T>> =>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    source.pipe(map((obj) => schema.parse(obj) as z.infer<T>));
