import { Mocked } from '@suites/doubles.jest';
import { ListCharactersHandler } from './list-characters.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { TestBed } from '@suites/unit';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ListCharactersQuery } from '../handler/list-characters.handler';
import { ConfigService } from '@nestjs/config';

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

const createPaginationResponse = (count = 20) => {
  const results = Array(count)
    .fill(null)
    .map(() => createCharacterResult());

  return {
    info: {
      count: 826,
      pages: 42,
      next: faker.internet.url(),
      prev: null,
    },
    results,
  };
};

describe('ListCharactersHandler', () => {
  const RICK_N_MORTY_API_URL = 'https://rickandmortyapi.com/api/character';

  let query: ListCharactersHandler;
  let httpProvider: Mocked<HttpProvider>;

  beforeAll(async () => {
    const configServiceMock = {
      getOrThrow: jest.fn(() => {
        return RICK_N_MORTY_API_URL;
      }),
    };

    const { unit, unitRef } = await TestBed.solitary(ListCharactersHandler)
      .mock(ConfigService)
      .final(configServiceMock)
      .compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
  });

  it('should be able to list characters with default pagination', async () => {
    const mockResponse = createPaginationResponse();
    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    const result = await query.execute(new ListCharactersQuery());

    expect(httpProvider.get).toHaveBeenCalledTimes(1);
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=1`,
    );
    expect(result).toHaveLength(20);
    expect(result[0]).toHaveProperty('name');
    expect(result[0]).toHaveProperty('image');
    expect(result[0]).toHaveProperty('species');
  });

  it('should be able to list characters with custom limit', async () => {
    const limit = 10;
    const mockResponse = createPaginationResponse();
    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    const result = await query.execute(new ListCharactersQuery(limit));

    expect(httpProvider.get).toHaveBeenCalledTimes(2);
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=1`,
    );
    expect(result).toHaveLength(limit);
  });

  it('should be able to list characters with custom page', async () => {
    const page = 2;
    const mockResponse = createPaginationResponse();
    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    const result = await query.execute(
      new ListCharactersQuery(undefined, page),
    );

    expect(httpProvider.get).toHaveBeenCalledTimes(3);
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=2`,
    );
    expect(result).toHaveLength(20);
  });

  it('should fetch multiple pages when requested characters span across pages', async () => {
    const limit = 30;
    const page = 1;
    const firstPageResponse = createPaginationResponse(20);
    const secondPageResponse = createPaginationResponse(20);

    httpProvider.get.mockImplementationOnce(async (url) => {
      if (url.includes('page=1')) {
        return of(firstPageResponse);
      }
      if (url.includes('page=2')) {
        return of(secondPageResponse);
      }
      return Promise.resolve(of({ info: {}, results: [] }));
    });

    const result = await query.execute(new ListCharactersQuery(limit, page));

    expect(httpProvider.get).toHaveBeenCalledTimes(5);
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=1`,
    );
    expect(httpProvider.get).toHaveBeenCalledWith(
      `${RICK_N_MORTY_API_URL}?page=2`,
    );
    expect(result).toHaveLength(limit);
  });

  it('should correctly handle pagination across page boundaries', async () => {
    const limit = 20;
    const page = 2; // This should fetch characters 21-35
    const firstPageResponse = createPaginationResponse(20);
    const secondPageResponse = createPaginationResponse(20);

    httpProvider.get.mockImplementationOnce(async (url) => {
      if (url.includes('page=2')) {
        return of(firstPageResponse);
      }
      if (url.includes('page=3')) {
        return of(secondPageResponse);
      }
      return Promise.resolve(of({ info: {}, results: [] }));
    });

    const result = await query.execute(new ListCharactersQuery(limit, page));

    expect(httpProvider.get).toHaveBeenCalledTimes(6);
    expect(httpProvider.get).toHaveBeenLastCalledWith(
      `${RICK_N_MORTY_API_URL}?page=2`,
    );
    expect(result).toHaveLength(limit);
  });

  it('should format characters correctly', async () => {
    const mockCharacter = createCharacterResult();
    const mockResponse = {
      info: { count: 1, pages: 1, next: faker.internet.url(), prev: null },
      results: [mockCharacter],
    };

    httpProvider.get.mockReturnValue(Promise.resolve(of(mockResponse)));

    const result = await query.execute(new ListCharactersQuery());

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      name: mockCharacter.name,
      image: mockCharacter.image,
      species: mockCharacter.species,
    });

    // Check that only the required properties are present
    const character = result[0];
    const expectedKeys = ['name', 'image', 'species'];
    expect(Object.keys(character).sort()).toEqual(expectedKeys.sort());
  });
});
