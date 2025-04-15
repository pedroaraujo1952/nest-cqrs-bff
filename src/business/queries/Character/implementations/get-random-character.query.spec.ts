import { TestBed } from '@suites/unit';
import { GetRandomCharacterHandler } from './get-random-character.query';
import { Mocked } from '@suites/doubles.jest';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../../business/contracts/providers/key-value-storage.contract';
import { CharacterDTO } from '../../../../modules/rickandmorty/dtos/character.dto';
import { faker } from '@faker-js/faker';
import { Observable } from 'rxjs';

describe('GetRandomCharacterHandler', () => {
  let query: GetRandomCharacterHandler;
  let httpProvider: Mocked<HttpProvider>;
  let cacheProvider: Mocked<KeyValueStorageProvider>;

  const characterFixtures: CharacterDTO = {
    id: faker.number.int(),
    created: faker.date.past().toISOString(),
    episode: [faker.internet.url()],
    gender: faker.string.alpha(),
    image: faker.internet.url(),
    location: {
      name: faker.person.firstName(),
      url: faker.internet.url(),
    },
    name: faker.person.fullName(),
    origin: {
      name: faker.person.firstName(),
      url: faker.internet.url(),
    },
    species: faker.string.alpha(),
    status: faker.string.alpha(),
    type: faker.string.alpha(),
    url: faker.internet.url(),
  };

  beforeAll(async () => {
    const { unit, unitRef } = await TestBed.solitary(
      GetRandomCharacterHandler,
    ).compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
    cacheProvider = unitRef.get<KeyValueStorageProvider>(
      KeyValueStorageProviderToken,
    );
  });

  it('It should be able to get a random character without cache', async () => {
    const mockObservable = new Observable((subscriber) => {
      subscriber.next({
        results: [characterFixtures],
        info: {
          count: 1,
          pages: 1,
          next: null,
          prev: null,
        },
      });
    });

    mockObservable.pipe = jest.fn().mockReturnValueOnce(mockObservable);
    httpProvider.get.mockReturnValueOnce(mockObservable);

    cacheProvider.get.mockResolvedValueOnce(undefined);
    cacheProvider.set.mockImplementationOnce(() => Promise.resolve());

    const character = await query.execute();

    expect(character).toBeDefined();
    expect(cacheProvider.get).not.toHaveReturnedWith({});
    expect(cacheProvider.set).toHaveBeenCalled();
  });

  it('It should be able to get a random character with cache', async () => {
    cacheProvider.get.mockResolvedValueOnce({
      results: [characterFixtures],
      info: {
        count: 1,
        pages: 1,
        next: faker.internet.url(),
        prev: null,
      },
    });

    const character = await query.execute();

    expect(character).toBeDefined();
    expect(cacheProvider.get).toHaveReturned();
    expect(cacheProvider.set).toHaveBeenCalled();
  });
});
