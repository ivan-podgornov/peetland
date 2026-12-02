import type { PlanStructureBuilder } from '@peetland/htn/dev';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { createPlace } from '@peetland/places/dev';
import { vi } from 'vitest';

import { DigThroughTrashTask } from '../src/dig-through-trash-task';

/**
 * Добавляет в структуру плана транзакцию «забрать находку»: положить её в карман, получить и
 * порадоваться ей
 */
export function buildPocketLoot(structure: PlanStructureBuilder): PlanStructureBuilder {
  return structure.transaction('pocket-loot', 'pocket-loot', (pocket) =>
    pocket.primitive('play-animation').primitive('add-item').primitive('psyche-react')
  );
}

/** Создаёт задачу копания в мусорке с настоящей фабрикой примитивов, если другая не передана */
export function createDigThroughTrashTask(
  places: IPlaces,
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory()
): DigThroughTrashTask {
  return new DigThroughTrashTask({
    npcTaskFactory,
    places,
  });
}

/** Создаёт мок мест, в которых подходящие мусорки — переданные, а ближайшая — первая из них */
export function createPlacesWithTrashBins(bins = [createPlace({ type: PlaceType.TrashBin })]) {
  return createMockedPlaces({
    filter: vi.fn(() => bins),
    findNearestAmong: vi.fn(() => bins[0]),
  });
}
