import { Geometry } from '@peetland/geometry';
import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFinder } from '../../src';
import type { PlaceQuery } from '../../src';

/** Зависимости, которые тестам файла не важны: ближайшее место не выбирается случайно */
const DEFAULT_DEPS = { random: createMockedRandom(false) };

describe('PlaceFinder', () => {
  describe('#findNearestPlace', () => {
    it('Возвращает место, ближайшее к актору среди не исключённых фактами', () => {
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        block: [],
      };
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([
          createPlace({
            id: 'far',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(10, 0, 0),
          }),
          createPlace({
            id: 'near',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(1, 0, 0),
          }),
        ]),
      });

      const place = finder.findNearestPlace(
        query,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(place?.id).toBe('near');
    });

    it('Если мест запрошенного типа нет, возвращает undefined', () => {
      const query: PlaceQuery = {
        type: PlaceType.BeggingSpot,
        block: [],
      };
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([createPlace({ type: PlaceType.TrashBin })]),
      });

      const place = finder.findNearestPlace(
        query,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(place).toBeUndefined();
    });

    it('Если все места запрошенного типа исключены фактами, возвращает undefined', () => {
      const now = {
        day: 2,
        hours: 14,
        minutes: 30,
      };
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'trash-bin-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        block: [
          {
            factType: 'placeTaken',
            ttlHours: 2,
          },
        ],
      };
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([
          createPlace({
            id: 'trash-bin-1',
            type: PlaceType.TrashBin,
          }),
        ]),
      });

      const place = finder.findNearestPlace(
        query,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(place).toBeUndefined();
    });
  });
});
