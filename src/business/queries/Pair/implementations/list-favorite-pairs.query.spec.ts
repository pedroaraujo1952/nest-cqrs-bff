import { Mocked } from '@suites/doubles.jest';
import { ListFavoritePairsHandler } from './list-favorite-pairs.query';
import { TestBed } from '@suites/unit';
import {
  FavoritePairsRepository,
  FavoritePairsRepositoryToken,
} from '../../../../business/contracts/repositories/pairs.repository';
import { faker } from '@faker-js/faker';
import { IPaginate } from '../../../../business/dtos/paginate.dto';
import { IPair } from '../../../../domain/entities/pair.entity';
import { ListFavoritePairsQuery } from '../handlers/list-favorite-pairs.handler';

describe('ListFavoritePairsHandler', () => {
  let handler: ListFavoritePairsHandler;
  let favoritePairsRepository: Mocked<FavoritePairsRepository>;

  beforeAll(async () => {
    const { unit, unitRef } = await TestBed.solitary(
      ListFavoritePairsHandler,
    ).compile();
    handler = unit;
    favoritePairsRepository = unitRef.get<FavoritePairsRepository>(
      FavoritePairsRepositoryToken,
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockPair = (): IPair => ({
    character: {
      name: faker.person.fullName(),
      image: faker.image.url(),
      species: faker.animal.type(),
    },
    cat: {
      id: faker.string.uuid(),
      image: faker.image.url(),
    },
  });

  it('should return a paginated list of favorite pairs', async () => {
    // Arrange
    const limit = 5;
    const page = 1;

    const mockPairs = Array.from({ length: limit }, createMockPair);
    const total = 10;

    favoritePairsRepository.list.mockResolvedValue({ total, data: mockPairs });

    const expectedResponse: IPaginate<IPair> = {
      total,
      perPage: limit,
      data: mockPairs,
    };

    // Act
    const result = await handler.execute(
      new ListFavoritePairsQuery(limit, page),
    );

    // Assert
    expect(favoritePairsRepository.list).toHaveBeenCalledWith({
      limit,
      offset: (page - 1) * limit,
    });
    expect(result).toEqual(expectedResponse);
  });

  it('should return a paginated list of favorite pairs with default page', async () => {
    // Arrange
    const limit = 5;

    const mockPairs = Array.from({ length: limit }, createMockPair);
    const total = 10;

    favoritePairsRepository.list.mockResolvedValue({ total, data: mockPairs });

    const expectedResponse: IPaginate<IPair> = {
      total,
      perPage: limit,
      data: mockPairs,
    };

    // Act
    const result = await handler.execute(new ListFavoritePairsQuery(limit));

    // Assert
    expect(favoritePairsRepository.list).toHaveBeenCalledWith({
      limit,
      offset: 0, // Default page should be 1, so offset is 0
    });
    expect(result).toEqual(expectedResponse);
  });

  it('should return empty list when no favorite pairs are found', async () => {
    // Arrange
    const limit = 5;
    const page = 1;

    favoritePairsRepository.list.mockResolvedValue({ total: 0, data: [] });

    const expectedResponse: IPaginate<IPair> = {
      total: 0,
      perPage: limit,
      data: [],
    };

    // Act
    const result = await handler.execute(
      new ListFavoritePairsQuery(limit, page),
    );

    // Assert
    expect(favoritePairsRepository.list).toHaveBeenCalledWith({
      limit,
      offset: (page - 1) * limit,
    });
    expect(result).toEqual(expectedResponse);
  });
});
