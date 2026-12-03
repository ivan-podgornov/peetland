import type { PlanStructureBuilder } from '@peetland/htn/dev';
import { ItemCatalog } from '@peetland/inventory';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { createPlace } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { vi } from 'vitest';

import { DigThroughTrashTask } from '../src/dig-through-trash-task';
import { LootTable } from '../src/loot-table';
import type { ILootTable } from '../src/loot-table';

/**
 * Добавляет в структуру плана транзакцию «забрать находку»: положить её в карман, получить и
 * порадоваться ей
 */
export function buildPocketLoot(structure: PlanStructureBuilder): PlanStructureBuilder {
  return structure.transaction('pocket-loot', 'pocket-loot', (pocket) =>
    pocket.primitive('play-animation').primitive('add-item').primitive('psyche-react')
  );
}

/**
 * Создаёт задачу копания в мусорке с настоящей фабрикой примитивов и таблицей находок по настоящему
 * каталогу, если другое не передано. В таблице удача никогда не выпадает
 */
export function createDigThroughTrashTask(
  places: IPlaces,
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory(),
  lootTable: ILootTable = new LootTable({
    random: createMockedRandom(false),
    catalog: new ItemCatalog(),
  })
): DigThroughTrashTask {
  return new DigThroughTrashTask({
    npcTaskFactory,
    places,
    lootTable,
  });
}

/** Создаёт мок мест, в которых подходящие мусорки — переданные, а ближайшая — первая из них */
export function createPlacesWithTrashBins(bins = [createPlace({ type: PlaceType.TrashBin })]) {
  return createMockedPlaces({
    filter: vi.fn(() => bins),
    findNearestAmong: vi.fn(() => bins[0]),
  });
}
