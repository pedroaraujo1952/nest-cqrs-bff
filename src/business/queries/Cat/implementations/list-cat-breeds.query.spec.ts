import { Mocked } from '@suites/doubles.jest';
import { ListCatBreedsHandler } from './list-cat-breeds.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { TestBed } from '@suites/unit';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ENV } from '../../../../constants/env';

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
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should list cat breeds from API', async () => {
    // Arrange
    const mockBreeds = Array(5)
      .fill(null)
      .map(() => createCatBreed());
    httpProvider.get.mockReturnValue(Promise.resolve(of(mockBreeds)));

    // Act
    const result = await query.execute();

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT, {
      'x-api-key': CATS_API_TOKEN,
    });

    expect(result).toEqual(mockBreeds);
    expect(result).toHaveLength(mockBreeds.length);
  });

  it('should handle empty results from API', async () => {
    // Arrange
    const emptyBreeds: any[] = [];
    httpProvider.get.mockReturnValue(Promise.resolve(of(emptyBreeds)));

    // Act
    const result = await query.execute();

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(CAT_BREEDS_ENDPOINT, {
      'x-api-key': CATS_API_TOKEN,
    });

    expect(result).toEqual(emptyBreeds);
    expect(result).toHaveLength(0);
  });
});
