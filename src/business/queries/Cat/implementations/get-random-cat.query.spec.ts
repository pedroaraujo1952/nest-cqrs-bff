import { Mocked } from '@suites/doubles.jest';
import { GetRandomCatHandler } from './get-random-cat.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { TestBed } from '@suites/unit';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ENV } from '../../../../constants/env';
import { QueryHandlerNotFoundException } from '@nestjs/cqrs';

const createCatResult = () => ({
  id: faker.string.uuid(),
  url: faker.image.url(),
  width: faker.number.int({ min: 200, max: 800 }),
  height: faker.number.int({ min: 200, max: 800 }),
});

describe('GetRandomCatHandler', () => {
  let query: GetRandomCatHandler;
  let httpProvider: Mocked<HttpProvider>;
  const CATS_API_URL = 'https://api.thecatapi.com/v1';
  const CATS_API_TOKEN = 'test-api-token';
  const CATS_ENDPOINT = `${CATS_API_URL}/images/search`;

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

    const { unit, unitRef } = await TestBed.solitary(GetRandomCatHandler)
      .mock(ConfigService)
      .final(configServiceMock)
      .compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should get a random cat', async () => {
    // Arrange
    const mockCat = createCatResult();
    httpProvider.get.mockReturnValue(Promise.resolve(of([mockCat])));

    // Act
    const result = await query.execute();

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(`${CATS_ENDPOINT}?limit=1`, {
      'x-api-key': CATS_API_TOKEN,
    });

    expect(result).toEqual({
      id: mockCat.id,
      image: mockCat.url,
    });
  });

  it('should throw QueryHandlerNotFoundException when no cat is returned', async () => {
    // Arrange
    httpProvider.get.mockReturnValue(Promise.resolve(of([])));

    // Act & Assert
    await expect(query.execute()).rejects.toThrow(
      QueryHandlerNotFoundException,
    );

    expect(httpProvider.get).toHaveBeenCalledWith(`${CATS_ENDPOINT}?limit=1`, {
      'x-api-key': CATS_API_TOKEN,
    });
  });

  it('should format cat data correctly', async () => {
    // Arrange
    const mockCat = createCatResult();
    httpProvider.get.mockReturnValue(Promise.resolve(of([mockCat])));

    // Act
    const result = await query.execute();

    // Assert
    expect(result).toEqual({
      id: mockCat.id,
      image: mockCat.url,
    });

    // Verify only expected properties are present
    const expectedKeys = ['id', 'image'];
    expect(Object.keys(result).sort()).toEqual(expectedKeys.sort());
  });

  it('should use the correct API credentials from config', async () => {
    // Arrange
    const mockCat = createCatResult();
    httpProvider.get.mockReturnValue(Promise.resolve(of([mockCat])));

    // Act
    await query.execute();

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(`${CATS_ENDPOINT}?limit=1`, {
      'x-api-key': CATS_API_TOKEN,
    });
  });
});
