export {};

describe('versionHelpers', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('latestFromArray keeps latest version per id and skips deleted records', () => {
    const { latestFromArray } = require('../../src/database/version-helpers');

    const result = latestFromArray([
      { id: 1, version: 1, is_deleted: false, value: 'old' },
      { id: 1, version: 2, is_deleted: false, value: 'new' },
      { id: 2, version: 1, is_deleted: true, value: 'deleted' },
      { id: 3, version: 2, is_deleted: false, value: 'keep' },
      { id: 3, version: 1, is_deleted: false, value: 'older' },
    ]);

    expect(result).toEqual([
      { id: 1, version: 2, is_deleted: false, value: 'new' },
      { id: 3, version: 2, is_deleted: false, value: 'keep' },
    ]);
  });

  test('nextId, nextVersion and currentRecord work with repository data', async () => {
    const { nextId, nextVersion, currentRecord } = require('../../src/database/version-helpers');
    const repo = {
      find: jest.fn().mockResolvedValueOnce([{ id: 8 }]),
      findBy: jest.fn().mockResolvedValue([{ id: 5, version: 1 }, { id: 5, version: 3 }, { id: 5, version: 2 }]),
    };

    await expect(nextId(repo)).resolves.toBe(9);
    await expect(nextVersion(repo, 5)).resolves.toBe(4);
    await expect(currentRecord(repo, 5)).resolves.toEqual({ id: 5, version: 3 });
  });

  test('nextId starts from one and currentRecord returns null for empty history', async () => {
    const { nextId, nextVersion, currentRecord } = require('../../src/database/version-helpers');
    const repo = {
      find: jest.fn().mockResolvedValue([]),
      findBy: jest.fn().mockResolvedValue([]),
    };

    await expect(nextId(repo)).resolves.toBe(1);
    await expect(nextVersion(repo, 10)).resolves.toBe(1);
    await expect(currentRecord(repo, 10)).resolves.toBeNull();
  });

  test('getLatest delegates to repo.find and returns latest non-deleted', async () => {
    const { getLatest } = require('../../src/database/version-helpers');
    const repo = {
      find: jest.fn().mockResolvedValue([
        { id: 1, version: 1, is_deleted: false },
        { id: 1, version: 2, is_deleted: false },
        { id: 2, version: 1, is_deleted: true },
      ]),
    };
    const result = await getLatest(repo);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: 1, version: 2 });
    expect(repo.find).toHaveBeenCalledTimes(1);
  });
});


