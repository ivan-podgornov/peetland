import type { PlanStructureBuilder } from '@peetland/htn/dev';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { createPlace } from '@peetland/places/dev';
import { vi } from 'vitest';

import { CollectBottlesTask } from '../src/collect-bottles-task';

/**
 * Добавляет в структуру плана транзакцию «забрать бутылку»: положить её в карман, получить и
 * порадоваться находке
 */
export function buildPocketBottle(structure: PlanStructureBuilder): PlanStructureBuilder {
  return structure.transaction('pocket-bottle', 'pocket-bottle', (pocket) =>
    pocket.primitive('play-animation').primitive('add-item').primitive('psyche-react')
  );
}

/** Создаёт задачу сбора бутылок с настоящей фабрикой примитивов, если другая не передана */
export function createCollectBottlesTask(
  places: IPlaces,
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory()
): CollectBottlesTask {
  return new CollectBottlesTask({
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
