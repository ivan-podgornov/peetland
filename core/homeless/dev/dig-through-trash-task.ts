import type { PlanStructureBuilder } from '@peetland/htn/dev';
import { ItemCatalog } from '@peetland/inventory';
import type { InventoryCounts } from '@peetland/inventory';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { createPlace } from '@peetland/places/dev';
import type { IRandom } from '@peetland/random';
import { createMockedRandom } from '@peetland/random/dev';
import { vi } from 'vitest';

import { DigThroughTrashTask } from '../src/dig-through-trash-task';
import { createLootTable } from '../src/loot-table';
import type { LootEntry } from '../src/loot-table';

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
 * Создаёт задачу копания в мусорке с настоящей фабрикой примитивов, моком случайных чисел и таблицей
 * улова по настоящему каталогу, если другое не передано
 */
export function createDigThroughTrashTask(
  places: IPlaces,
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory(),
  random: IRandom = createMockedRandom(false),
  loot: readonly LootEntry[] = createLootTable(new ItemCatalog())
): DigThroughTrashTask {
  return new DigThroughTrashTask({
    npcTaskFactory,
    places,
    random,
    loot,
  });
}

/** Создаёт мок мест, в которых подходящие мусорки — переданные, а ближайшая — первая из них */
export function createPlacesWithTrashBins(bins = [createPlace({ type: PlaceType.TrashBin })]) {
  return createMockedPlaces({
    filter: vi.fn(() => bins),
    findNearestAmong: vi.fn(() => bins[0]),
  });
}

/**
 * Создаёт инвентарь, в котором весь улов уже на пределе переноски: больше NPC ничего не унесёт.
 * Чтобы оставить место для находок, в тесте уменьшают количество нужного предмета
 */
export function createInventoryFullOfLoot(): InventoryCounts {
  return createLootTable(new ItemCatalog()).reduce<InventoryCounts>(
    (counts, { item, maxCarried }) => {
      counts[item] = maxCarried;
      return counts;
    },
    {}
  );
}
