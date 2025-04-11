import { CatsService } from './cats.service';
import { type Mocked, TestBed } from '@suites/unit';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../business/contracts/providers/http.contract';
import { CatDTO } from '../dtos/cat.dto';
import { faker } from '@faker-js/faker';
import { Observable } from 'rxjs';
import { NotFoundException } from '@nestjs/common';

describe('CatsService', () => {
  let catsService: CatsService;
  let httpProvider: Mocked<HttpProvider>;

  beforeAll(async () => {
    const { unit, unitRef } = await TestBed.solitary(CatsService).compile();

    catsService = unit;
    httpProvider = unitRef.get<HttpProvider>(HttpProviderToken);
  });

  describe('getRandom()', () => {
    it('It should be able to get a random cat', async () => {
      const catFixtures: CatDTO = {
        id: faker.string.hexadecimal(),
        height: faker.number.int(),
        url: faker.internet.url(),
        width: faker.number.int(),
      };

      const mockObservable = new Observable((subscriber) => {
        subscriber.next([catFixtures]);
      });
      mockObservable.pipe = jest.fn().mockReturnValueOnce(mockObservable);
      httpProvider.get.mockReturnValueOnce(mockObservable);

      const cat = await catsService.getRandom();

      expect(cat).toBeDefined();
      expect(httpProvider.get).toHaveBeenCalled();
    });

    it('It should not be able to get a random cat', async () => {
      const mockObservable = new Observable((subscriber) => {
        subscriber.next([]);
      });
      mockObservable.pipe = jest.fn().mockReturnValueOnce(mockObservable);
      httpProvider.get.mockReturnValueOnce(mockObservable);

      expect(httpProvider.get).toHaveBeenCalled();
      await expect(catsService.getRandom()).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
