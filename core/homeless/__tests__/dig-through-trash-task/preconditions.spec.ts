import { plan, planSteps } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { PlaceType } from '@peetland/places';
import { createMockedPlaces } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { createDigThroughTrashTask, createPlacesWithTrashBins } from '../../dev';
import { MAX_BOTTLES } from '../../src/constants';

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Предусловия', () => {
      it('Если NPC унесёт ещё бутылку и мусорки есть, план составляется', () => {
        const task = createDigThroughTrashTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder()
          .withInventory({ [Item.Bottles]: MAX_BOTTLES - 1 })
          .build();

        expect(planSteps(task, state)).not.toBeNull();
      });

      it('Если у NPC MAX_BOTTLES бутылок, план не составляется', () => {
        const task = createDigThroughTrashTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder().withInventory({ [Item.Bottles]: MAX_BOTTLES }).build();

        expect(planSteps(task, state)).toBeNull();
      });

      it('Если подходящих мусорок нет, план не составляется', () => {
        const places = createMockedPlaces({ filter: vi.fn(() => []) });

        expect(planSteps(createDigThroughTrashTask(places), NpcStateBuilder.default())).toBeNull();
      });

      it('Ищет мусорки среди мест типа PlaceType.TrashBin', () => {
        const places = createMockedPlaces();

        plan(createDigThroughTrashTask(places), NpcStateBuilder.default());

        expect(places.filter).toHaveBeenCalledWith(
          expect.objectContaining({ type: PlaceType.TrashBin }),
          expect.anything()
        );
      });
    });
  });
});
