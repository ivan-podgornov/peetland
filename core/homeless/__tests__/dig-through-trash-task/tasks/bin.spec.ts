import { Geometry } from '@peetland/geometry';
import { plan } from '@peetland/htn/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { PlaceType } from '@peetland/places';
import { createPlace } from '@peetland/places/dev';
import { describe, expect, it } from 'vitest';

import { createDigThroughTrashTask, createPlacesWithTrashBins } from '../../../dev';

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Выбор мусорки', () => {
      it('Выбирает мусорку из не исследованных и не занятых по памяти', () => {
        const places = createPlacesWithTrashBins();

        plan(createDigThroughTrashTask(places), NpcStateBuilder.default());

        expect(places.filter).toHaveBeenCalledWith(
          {
            type: PlaceType.TrashBin,
            rules: [
              {
                factType: 'binSearched',
                laterThan: 360,
              },
              {
                factType: 'placeTaken',
                laterThan: 120,
              },
            ],
          },
          expect.anything()
        );
      });

      it('Мусорку выбирает ближайшую к NPC', () => {
        const bin = createPlace({ type: PlaceType.TrashBin });
        const places = createPlacesWithTrashBins([bin]);
        const state = new NpcStateBuilder().withPosition(1, 2, 3).build();

        plan(createDigThroughTrashTask(places), state);

        expect(places.findNearestAmong).toHaveBeenCalledWith(Geometry.vector3(1, 2, 3), [bin]);
      });
    });
  });
});
