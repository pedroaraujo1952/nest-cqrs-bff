import { Mocked } from '@suites/doubles.jest';
import { GetPairsHandler } from './get-pairs.query';
import { TestBed } from '@suites/unit';
import { QueryBus } from '@nestjs/cqrs';
import { faker } from '@faker-js/faker';
import { IPaginate } from '../../../shared/dtos/paginate.dto';
import { IPair } from '../../../../domain/entities/pair.entity';
import { GetPairsQuery } from '../handlers/get-pairs.handler';
import { ListCharactersQuery } from '../../../../modules/rickandmorty/queries/handler/list-characters.handler';
import { ListCatsQuery } from '../../../../modules/cats/queries/handlers/list-cats.handler';

describe('GetPairsHandler', () => {
  let handler: GetPairsHandler;
  let queryBus: Mocked<QueryBus>;

  beforeAll(async () => {
    const { unit, unitRef } = await TestBed.solitary(GetPairsHandler).compile();
    handler = unit;
    queryBus = unitRef.get<QueryBus>(QueryBus);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockCharacter = () => ({
    name: faker.person.fullName(),
    image: faker.image.url(),
    species: faker.animal.type(),
  });

  const createMockCat = () => ({
    id: faker.string.uuid(),
    image: faker.image.url(),
  });

  it('should return pairs successfully', async () => {
    // Arrange
    const limit = 5;
    const page = 1;

    const characters = Array.from({ length: limit }, createMockCharacter);
    const cats = Array.from({ length: limit }, createMockCat);

    queryBus.execute
      .mockResolvedValueOnce(characters) // ListCharactersQuery
      .mockResolvedValueOnce(cats); // ListCatsQuery

    const expectedResponse: IPaginate<IPair> = {
      perPage: limit,
      total: ListCharactersQuery.TOTAL_CHARACTERS_API,
      data: characters.map((character, i) => ({
        character,
        cat: cats[i],
      })),
    };

    // Act
    const result = await handler.execute(new GetPairsQuery(limit, page));

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new ListCharactersQuery(limit, page),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(new ListCatsQuery(limit));
    expect(result).toEqual(expectedResponse);
  });

  it('should return pairs with fewer items if one list is shorter', async () => {
    // Arrange
    const limit = 5;
    const page = 1;

    const characters = Array.from({ length: limit }, createMockCharacter);
    const cats = Array.from({ length: 3 }, createMockCat); // Fewer cats

    queryBus.execute
      .mockResolvedValueOnce(characters) // ListCharactersQuery
      .mockResolvedValueOnce(cats); // ListCatsQuery

    const expectedResponse: IPaginate<IPair> = {
      perPage: cats.length,
      total: ListCharactersQuery.TOTAL_CHARACTERS_API,
      data: characters.slice(0, cats.length).map((character, i) => ({
        character,
        cat: cats[i],
      })),
    };

    // Act
    const result = await handler.execute(new GetPairsQuery(limit, page));

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new ListCharactersQuery(limit, page),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(new ListCatsQuery(limit));
    expect(result).toEqual(expectedResponse);
  });

  it('should handle cases where no characters or cats are found', async () => {
    // Arrange
    const limit = 5;
    const page = 1;

    queryBus.execute
      .mockResolvedValueOnce([]) // No characters found
      .mockResolvedValueOnce([]); // No cats found

    const expectedResponse: IPaginate<IPair> = {
      perPage: 0,
      total: ListCharactersQuery.TOTAL_CHARACTERS_API,
      data: [],
    };

    // Act
    const result = await handler.execute(new GetPairsQuery(limit, page));

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new ListCharactersQuery(limit, page),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(new ListCatsQuery(limit));
    expect(result).toEqual(expectedResponse);
  });
});
