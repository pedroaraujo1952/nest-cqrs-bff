import { Mocked } from '@suites/doubles.jest';
import { FavoritePairHandler } from './favorite-pair.command';
import { TestBed } from '@suites/unit';
import { QueryBus } from '@nestjs/cqrs';
import {
  FavoritePairsRepository,
  FavoritePairsRepositoryToken,
} from '../../../../business/contracts/repositories/pairs.repository';
import { FavoritePairCommand } from '../handlers/favorite-pair.handler';
import { SearchCharacterByNameQuery } from '../../../../business/queries/Character/handler/search-character-by-name.handler';
import { PairAlreadyExistsError } from '../../../../business/errors/pair-already-exists.error';
import { CharacterNotFoundError } from '../../../../business/errors/character-not-found.error';
import { NetworkError } from '../../../../business/errors/network.error';
import { faker } from '@faker-js/faker';

describe('FavoritePairHandler', () => {
  let command: FavoritePairHandler;
  let favoritePairsRepository: Mocked<FavoritePairsRepository>;
  let queryBus: Mocked<QueryBus>;

  beforeAll(async () => {
    const { unit, unitRef } =
      await TestBed.solitary(FavoritePairHandler).compile();

    command = unit;
    favoritePairsRepository = unitRef.get<FavoritePairsRepository>(
      FavoritePairsRepositoryToken,
    );
    queryBus = unitRef.get<QueryBus>(QueryBus);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockPair = () => ({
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

  it('should favorite a pair successfully', async () => {
    // Arrange
    const mockPair = createMockPair();

    queryBus.execute.mockResolvedValue(mockPair.character);
    favoritePairsRepository.list.mockResolvedValue({ total: 0, data: [] });
    favoritePairsRepository.create.mockResolvedValue(mockPair);

    // Act
    await command.execute(new FavoritePairCommand(mockPair));

    // Assert
    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(mockPair.character.name),
    );
    expect(favoritePairsRepository.list).toHaveBeenCalledWith({
      catId: mockPair.cat.id,
      characterName: mockPair.character.name,
    });
    expect(favoritePairsRepository.create).toHaveBeenCalledWith({
      character: mockPair.character,
      cat: mockPair.cat,
    });
  });

  it('should throw PairAlreadyExistsError when pair already exists', async () => {
    // Arrange
    const mockPair = createMockPair();

    queryBus.execute.mockResolvedValue(mockPair.character);
    favoritePairsRepository.list.mockResolvedValue({
      total: 1,
      data: [mockPair],
    });

    // Act & Assert
    await expect(
      command.execute(new FavoritePairCommand(mockPair)),
    ).rejects.toThrow(PairAlreadyExistsError);

    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(mockPair.character.name),
    );
    expect(favoritePairsRepository.list).toHaveBeenCalledWith({
      catId: mockPair.cat.id,
      characterName: mockPair.character.name,
    });
    expect(favoritePairsRepository.create).not.toHaveBeenCalled();
  });

  it('should throw CharacterNotFoundError when character does not exist (NetworkError)', async () => {
    // Arrange
    const mockPair = createMockPair();

    queryBus.execute.mockRejectedValue(
      new NetworkError('Network error message'),
    );

    // Act & Assert
    await expect(
      command.execute(new FavoritePairCommand(mockPair)),
    ).rejects.toThrow(CharacterNotFoundError);

    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(mockPair.character.name),
    );
    expect(favoritePairsRepository.list).not.toHaveBeenCalled();
    expect(favoritePairsRepository.create).not.toHaveBeenCalled();
  });

  it('should propagate other errors', async () => {
    // Arrange
    const mockPair = createMockPair();
    const otherError = new Error('Some other error');

    queryBus.execute.mockRejectedValue(otherError);

    // Act & Assert
    await expect(
      command.execute(new FavoritePairCommand(mockPair)),
    ).rejects.toThrow(otherError);

    expect(queryBus.execute).toHaveBeenCalledWith(
      new SearchCharacterByNameQuery(mockPair.character.name),
    );
    expect(favoritePairsRepository.list).not.toHaveBeenCalled();
    expect(favoritePairsRepository.create).not.toHaveBeenCalled();
  });
});
