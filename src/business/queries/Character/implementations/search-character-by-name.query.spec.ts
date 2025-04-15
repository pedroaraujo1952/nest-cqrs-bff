import { Mocked } from '@suites/doubles.jest';
import { SearchCharacterByNameHandler } from './search-character-by-name.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { TestBed } from '@suites/unit';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ENV } from '../../../../constants/env';
import { SearchCharacterByNameQuery } from '../handler/search-character-by-name.handler';

const createCharacterResult = () => ({
  name: faker.person.fullName(),
  image: faker.image.url(),
  species: faker.animal.type(),
  status: faker.helpers.arrayElement(['Alive', 'Dead', 'unknown']),
  gender: faker.helpers.arrayElement(['Male', 'Female', 'unknown']),
  origin: {
    name: faker.location.country(),
    url: faker.internet.url(),
  },
  location: {
    name: faker.location.city(),
    url: faker.internet.url(),
  },
  url: faker.internet.url(),
  created: faker.date.past().toISOString(),
  episode: Array(faker.number.int({ min: 1, max: 5 }))
    .fill(null)
    .map(() => faker.internet.url()),
  type: faker.helpers.arrayElement(['Human', 'Alien', 'Robot', '']),
  id: faker.number.int({ min: 1, max: 1000 }),
});

const createPaginationResponse = (count = 1) => {
  const results = Array(count)
    .fill(null)
    .map(() => createCharacterResult());

  return {
    info: {
      count: count,
      pages: 1,
      next: faker.internet.url(),
      prev: null,
    },
    results,
  };
};

describe('SearchCharacterByNameHandler', () => {
  let query: SearchCharacterByNameHandler;
  let httpProvider: Mocked<HttpProvider>;
  const RICK_N_MORTY_API_URL = 'https://rickandmortyapi.com/api/character';

  beforeAll(async () => {
    const configServiceMock = {
      getOrThrow: jest.fn((key: string) => {
        if (key === ENV.RICK_N_MORTY_API_URL) {
          return RICK_N_MORTY_API_URL;
        }
        return '';
      }),
    };

    const { unit, unitRef } = await TestBed.solitary(
      SearchCharacterByNameHandler,
    )
      .mock(ConfigService)
      .final(configServiceMock)
      .compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should search character by name from API', async () => {
    // Arrange
    const characterName = 'Rick';
    const mockCharacter = createCharacterResult();
    mockCharacter.name = characterName;
    const mockResponse = createPaginationResponse();
    mockResponse.results[0] = mockCharacter;

    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    // Act
    const result = await query.execute(
      new SearchCharacterByNameQuery(characterName),
    );

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=1&name=${characterName}`,
    );

    expect(result).toEqual({
      name: mockCharacter.name,
      image: mockCharacter.image,
      species: mockCharacter.species,
    });
  });

  it('should format character data correctly', async () => {
    // Arrange
    const characterName = 'Summer';
    const mockCharacter = createCharacterResult();
    mockCharacter.name = characterName;
    const mockResponse = createPaginationResponse();
    mockResponse.results[0] = mockCharacter;

    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    // Act
    const result = await query.execute(
      new SearchCharacterByNameQuery(characterName),
    );

    // Assert
    expect(result).toEqual({
      name: mockCharacter.name,
      image: mockCharacter.image,
      species: mockCharacter.species,
    });

    // Verify only expected properties are present
    const expectedKeys = ['name', 'image', 'species'];
    expect(Object.keys(result).sort()).toEqual(expectedKeys.sort());
  });
});
