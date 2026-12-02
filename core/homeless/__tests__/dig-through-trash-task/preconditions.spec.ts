import { plan, planSteps } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createInventoryFullOfLoot,
  createPlacesWithTrashBins,
} from '../../dev';
import { MAX_BOTTLES, MAX_WASTE_PAPER } from '../../src/constants';

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Предусловия', () => {
      it('Если NPC унесёт ещё хоть что-то и мусорки есть, план составляется', () => {
        const task = createDigThroughTrashTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder()
          .withInventory({
            [Item.Bottles]: MAX_BOTTLES - 1,
          })
          .build();

        expect(planSteps(task, state)).not.toBeNull();
      });

      it('Если бутылки уносить некуда, а макулатура помещается, план составляется', () => {
        const task = createDigThroughTrashTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder()
          .withInventory({
            ...createInventoryFullOfLoot(),
            [Item.WastePaper]: MAX_WASTE_PAPER - 1,
          })
          .build();

        expect(planSteps(task, state)).not.toBeNull();
      });

      it('Если всё, что можно унести, уже у NPC, план не составляется', () => {
        const task = createDigThroughTrashTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder().withInventory(createInventoryFullOfLoot()).build();

        expect(planSteps(task, state)).toBeNull();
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

      it('Предусловия не разыгрывают улов: если план не составляется, случайные числа не тратятся', () => {
        const random = createMockedRandom(false);
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          random
        );
        const state = new NpcStateBuilder().withInventory(createInventoryFullOfLoot()).build();

        expect(planSteps(task, state)).toBeNull();
        expect(random.pickWeighted).not.toHaveBeenCalled();
      });
    });
  });
});
