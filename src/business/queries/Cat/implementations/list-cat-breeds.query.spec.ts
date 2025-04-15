/* eslint-disable @typescript-eslint/unbound-method */
import { Mocked } from '@suites/doubles.jest';
import { ListCatBreedsHandler } from './list-cat-breeds.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../../business/contracts/providers/key-value-storage.contract';
import { TestBed } from '@suites/unit';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ENV } from '../../../../constants/env';
import { CatBreedDTO } from '../../../../modules/cats/dtos/cat.dto';

const createCatBreed = () => ({
  id: faker.string.uuid(),
  weight: {
    imperial: faker.string.alphanumeric(),
    metric: faker.string.alphanumeric(),
  },
  name: faker.animal.cat(),
  temperament: faker.string.alphanumeric(),
  origin: faker.string.alphanumeric(),
  country_codes: faker.string.alphanumeric(),
  country_code: faker.string.alphanumeric(),
  life_span: faker.string.alphanumeric(),
  wikipedia_url: faker.internet.url(),
});

describe('ListCatBreedsHandler', () => {
  let query: ListCatBreedsHandler;
  let httpProvider: Mocked<HttpProvider>;
  let cacheProvider: Mocked<KeyValueStorageProvider>;
  const CATS_API_URL = 'https://api.thecatapi.com/v1';
  const CATS_API_TOKEN = 'test-api-token';
  const CAT_BREEDS_ENDPOINT = `${CATS_API_URL}/breeds`;

  beforeAll(async () => {
    const configServiceMock = {
      getOrThrow: jest.fn((key: string) => {
        if (key === ENV.CATS_API_URL) {
          return CATS_API_URL;
        }
        if (key === ENV.CATS_API_TOKEN) {
          return CATS_API_TOKEN;
        }
        return '';
      }),
    };

    const { unit, unitRef } = await TestBed.solitary(ListCatBreedsHandler)
      .mock(ConfigService)
      .final(configServiceMock)
      .compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
    cacheProvider = unitRef.get<KeyValueStorageProvider>(
      KeyValueStorageProviderToken,
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should list cat breeds from API and cache the result', async () => {
    // Arrange
    const mockBreeds = Array(5)
      .fill(null)
      .map(() => createCatBreed());
    cacheProvider.get.mockResolvedValue(null);
    httpProvider.get.mockReturnValue(of(mockBreeds));
    cacheProvider.set.mockResolvedValue(undefined);

    // Act
    const result = await query.execute();

    // Assert
    expect(cacheProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT);
    expect(httpProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT, {
      'x-api-key': CATS_API_TOKEN,
    });
    expect(cacheProvider.set).toHaveBeenCalledWith(
      CAT_BREEDS_ENDPOINT,
      mockBreeds,
    );

    expect(result).toEqual(mockBreeds);
    expect(result).toHaveLength(mockBreeds.length);
  });

  it('should retrieve cat breeds from cache when available', async () => {
    // Arrange
    const mockBreeds = Array(3)
      .fill(null)
      .map(() => createCatBreed());
    cacheProvider.get.mockResolvedValue(mockBreeds);

    // We need to mock the validation function since it will be called on the cached data

    const originalParse = CatBreedDTO.array().parse;
    CatBreedDTO.array().parse = jest.fn().mockReturnValue(mockBreeds);

    // Act
    const result = await query.execute();

    // Assert
    expect(cacheProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT);

    expect(httpProvider.get).not.toHaveBeenCalled();
    expect(cacheProvider.set).not.toHaveBeenCalled();

    expect(result).toEqual(mockBreeds);
    expect(result).toHaveLength(mockBreeds.length);

    // Restore original parse function
    CatBreedDTO.array().parse = originalParse;
  });

  it('should handle empty results from API', async () => {
    // Arrange
    const emptyBreeds: any[] = [];
    cacheProvider.get.mockResolvedValue(null);
    httpProvider.get.mockReturnValue(of(emptyBreeds));
    cacheProvider.set.mockResolvedValue(undefined);

    // Act
    const result = await query.execute();

    // Assert
    expect(cacheProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT);
    expect(httpProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT, {
      'x-api-key': CATS_API_TOKEN,
    });
    expect(cacheProvider.set).toHaveBeenCalledWith(
      CAT_BREEDS_ENDPOINT,
      emptyBreeds,
    );

    expect(result).toEqual(emptyBreeds);
    expect(result).toHaveLength(0);
  });
});
