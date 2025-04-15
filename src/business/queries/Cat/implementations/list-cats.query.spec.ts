import { Mocked } from '@suites/doubles.jest';
import { ListCatsHandler } from './list-cats.query';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ENV } from '../../../../constants/env';
import { TestBed } from '@suites/unit';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { of } from 'rxjs';
import { ListCatsQuery } from '../handlers/list-cats.handler';

const createCatResult = () => ({
  id: faker.string.uuid(),
  url: faker.image.url(),
  width: faker.number.int({ min: 200, max: 800 }),
  height: faker.number.int({ min: 200, max: 800 }),
});

describe('ListCatsHandler', () => {
  let query: ListCatsHandler;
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

    const { unit, unitRef } = await TestBed.solitary(ListCatsHandler)
      .mock(ConfigService)
      .final(configServiceMock)
      .compile();

    query = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be able to list cats', async () => {
    const mockedCat = createCatResult();

    // Arrange
    httpProvider.get.mockReturnValue(Promise.resolve(of([mockedCat])));

    // Act
    const result = await query.execute(new ListCatsQuery());

    // Assert
    expect(httpProvider.get).toHaveBeenCalledWith(`${CATS_ENDPOINT}?limit=10`);

    expect(result).toBeDefined();
  });
});
