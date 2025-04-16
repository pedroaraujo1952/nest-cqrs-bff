import { Query } from '@nestjs/cqrs';
import { ICat } from 'src/domain/entities/cat.entity';

export class ListCatBreedsQuery extends Query<ICat['breed'][]> {}
