import { plan, planSteps } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createMockedLootTable,
  createPlacesWithTrashBins,
} from '../../dev';

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Предусловия', () => {
      it('Если таблица добычи ещё что-то даёт унести и мусорки есть, план составляется', () => {
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          createMockedLootTable({ finds: [Item.Bottles] })
        );

        expect(planSteps(task, NpcStateBuilder.default())).not.toBeNull();
      });

      it('Спрашивает у таблицы добычи, унесёт ли NPC ещё хоть что-то, с инвентарём NPC', () => {
        const lootTable = createMockedLootTable({ finds: [Item.Bottles] });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );
        const state = NpcStateBuilder.default();

        planSteps(task, state);

        expect(lootTable.canCarryMore).toHaveBeenCalledWith(state.self.inventory);
      });

      it('Если таблица добычи больше ничего не даёт унести, план не составляется', () => {
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          createMockedLootTable({ canCarryMore: false })
        );

        expect(planSteps(task, NpcStateBuilder.default())).toBeNull();
      });

      it('Если подходящих мусорок нет, план не составляется', () => {
        const places = createMockedPlaces({
          filter: vi.fn(() => []),
        });

        expect(planSteps(createDigThroughTrashTask(places), NpcStateBuilder.default())).toBeNull();
      });

      it('Ищет мусорки среди мест типа PlaceType.TrashBin', () => {
        const places = createMockedPlaces();

        plan(createDigThroughTrashTask(places), NpcStateBuilder.default());

        expect(places.filter).toHaveBeenCalledWith(
          expect.objectContaining({
            type: PlaceType.TrashBin,
          }),
          expect.anything()
        );
      });

      it('Предусловия не разыгрывают добычу: если план не составляется, таблицу о находках не спрашивают', () => {
        const lootTable = createMockedLootTable({ canCarryMore: false });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );

        expect(planSteps(task, NpcStateBuilder.default())).toBeNull();
        expect(lootTable.rollNextFind).not.toHaveBeenCalled();
      });
    });
  });
});
