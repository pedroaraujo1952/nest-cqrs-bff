import { Mocked } from '@suites/doubles.jest';
import { GetSinglePairHandler } from './get-single-pair.query';
import { TestBed } from '@suites/unit';
import { QueryBus } from '@nestjs/cqrs';
import { faker } from '@faker-js/faker';
import { IPair } from '../../../../domain/entities/pair.entity';
import { GetSinglePairQuery } from '../handlers/get-single-pair.handler';
import { SearchCharacterByNameQuery } from '../../../../modules/rickandmorty/queries/handler/search-character-by-name.handler';
import { SearchCatByBreedQuery } from '../../../../modules/cats/queries/handlers/search-cat-by-breed.handler';
import { GetRandomCatQuery } from '../../../../modules/cats/queries/handlers/get-random-cat.handler';
import { GetRandomCharacterQuery } from '../../../../modules/rickandmorty/queries/handler/get-random-character.handler';

describe('GetSinglePairHandler', () => {
  let handler: GetSinglePairHandler;
  let queryBus: Mocked<QueryBus>;

  beforeAll(async () => {
    const { unit, unitRef } =
      await TestBed.solitary(GetSinglePairHandler).compile();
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

  it('should return a pair when both character name and cat breed are provided', async () => {
    // Arrange
    const catBreed = faker.animal.type();
    const characterName = faker.person.fullName();

    const mockCharacter = createMockCharacter();
    const mockCat = createMockCat();

    queryBus.execute
      .mockResolvedValueOnce(mockCharacter) // SearchCharacterByNameQuery
      .mockResolvedValueOnce(mockCat); // SearchCatByBreedQuery

    const expectedResponse: IPair = { character: mockCharacter, cat: mockCat };

    // Act
    const result = await handler.execute(
      new GetSinglePairQuery(characterName, catBreed),
    );

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(characterName),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCatByBreedQuery(catBreed),
    );
    expect(result).toEqual(expectedResponse);
  });

  it('should return a pair when only character name is provided', async () => {
    // Arrange
    const characterName = faker.person.fullName();

    const mockCharacter = createMockCharacter();
    const mockCat = createMockCat();

    queryBus.execute
      .mockResolvedValueOnce(mockCharacter) // SearchCharacterByNameQuery
      .mockResolvedValueOnce(mockCat); // GetRandomCatQuery

    const expectedResponse: IPair = { character: mockCharacter, cat: mockCat };

    // Act
    const result = await handler.execute(new GetSinglePairQuery(characterName));

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(characterName),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(new GetRandomCatQuery());
    expect(result).toEqual(expectedResponse);
  });

  it('should return a pair when only cat breed is provided', async () => {
    // Arrange
    const catBreed = faker.animal.type();

    const mockCharacter = createMockCharacter();
    const mockCat = createMockCat();

    queryBus.execute
      .mockResolvedValueOnce(mockCharacter) // GetRandomCharacterQuery
      .mockResolvedValueOnce(mockCat); // SearchCatByBreedQuery

    const expectedResponse: IPair = { character: mockCharacter, cat: mockCat };

    // Act
    const result = await handler.execute(
      new GetSinglePairQuery(undefined, catBreed),
    );

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetRandomCharacterQuery(),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCatByBreedQuery(catBreed),
    );
    expect(result).toEqual(expectedResponse);
  });

  it('should return a pair when neither character name nor cat breed is provided', async () => {
    // Arrange
    const mockCharacter = createMockCharacter();
    const mockCat = createMockCat();

    queryBus.execute
      .mockResolvedValueOnce(mockCharacter) // GetRandomCharacterQuery
      .mockResolvedValueOnce(mockCat); // GetRandomCatQuery

    const expectedResponse: IPair = { character: mockCharacter, cat: mockCat };

    // Act
    const result = await handler.execute(new GetSinglePairQuery());

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetRandomCharacterQuery(),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(new GetRandomCatQuery());
    expect(result).toEqual(expectedResponse);
  });
});
