import { Geometry } from '@peetland/geometry';
import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFinder } from '../../src';

/** Зависимости, которые тестам файла не важны: место выбирается ближайшее, не случайное */
const DEFAULT_DEPS = { random: createMockedRandom(false) };

/** Момент, в котором находится NPC: второй день, 14:30 */
const NOW = {
  day: 2,
  hours: 14,
  minutes: 30,
};

describe('PlaceFinder', () => {
  describe('при выборе ближайшего места', () => {
    it('Если у места есть свежий факт placeTaken, место не выбирается', () => {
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
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([
          createPlace({
            id: 'trash-bin-1',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(1, 0, 0),
          }),
          createPlace({
            id: 'trash-bin-2',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(5, 0, 0),
          }),
        ]),
      });

      const place = finder.findNearestPlace(
        {
          type: PlaceType.TrashBin,
          block: [
            {
              factType: 'placeTaken',
              ttlHours: 2,
            },
          ],
        },
        new NpcStateBuilder().withMemory(memory).withTime(NOW).build()
      );

      expect(place?.id).toBe('trash-bin-2');
    });

    it('Если у мусорки есть свежий факт binSearched, мусорка не выбирается', () => {
      const memory = new Memory();
      memory.remember({
        type: 'binSearched',
        details: { placeId: 'trash-bin-1' },
        rememberedAt: {
          day: 2,
          hours: 9,
          minutes: 30,
        },
      });
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([
          createPlace({
            id: 'trash-bin-1',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(1, 0, 0),
          }),
          createPlace({
            id: 'trash-bin-2',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(5, 0, 0),
          }),
        ]),
      });

      const place = finder.findNearestPlace(
        {
          type: PlaceType.TrashBin,
          block: [
            {
              factType: 'binSearched',
              ttlHours: 6,
            },
          ],
        },
        new NpcStateBuilder().withMemory(memory).withTime(NOW).build()
      );

      expect(place?.id).toBe('trash-bin-2');
    });

    it('Если факт старше TTL, место выбирается', () => {
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'trash-bin-1' },
        rememberedAt: {
          day: 2,
          hours: 11,
          minutes: 30,
        },
      });
      const nearest = createPlace({
        id: 'trash-bin-1',
        type: PlaceType.TrashBin,
        position: Geometry.vector3(1, 0, 0),
      });
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([nearest]),
      });

      const place = finder.findNearestPlace(
        {
          type: PlaceType.TrashBin,
          block: [
            {
              factType: 'placeTaken',
              ttlHours: 2,
            },
          ],
        },
        new NpcStateBuilder().withMemory(memory).withTime(NOW).build()
      );

      expect(place).toBe(nearest);
    });

    it('Если факт о другом месте, место выбирается', () => {
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'begging-spot-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const nearest = createPlace({
        id: 'trash-bin-1',
        type: PlaceType.TrashBin,
        position: Geometry.vector3(1, 0, 0),
      });
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([nearest]),
      });

      const place = finder.findNearestPlace(
        {
          type: PlaceType.TrashBin,
          block: [
            {
              factType: 'placeTaken',
              ttlHours: 2,
            },
          ],
        },
        new NpcStateBuilder().withMemory(memory).withTime(NOW).build()
      );

      expect(place).toBe(nearest);
    });

    it('Возраст факта через полночь считается от смены дня, а не от разницы времени суток', () => {
      const memory = new Memory();
      memory.remember({
        type: 'binSearched',
        details: { placeId: 'trash-bin-1' },
        rememberedAt: {
          day: 1,
          hours: 23,
          minutes: 50,
        },
      });
      const finder = new PlaceFinder({
        ...DEFAULT_DEPS,
        places: createPlaces([
          createPlace({
            id: 'trash-bin-1',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(1, 0, 0),
          }),
          createPlace({
            id: 'trash-bin-2',
            type: PlaceType.TrashBin,
            position: Geometry.vector3(5, 0, 0),
          }),
        ]),
      });

      const place = finder.findNearestPlace(
        {
          type: PlaceType.TrashBin,
          block: [
            {
              factType: 'binSearched',
              ttlHours: 6,
            },
          ],
        },
        new NpcStateBuilder()
          .withMemory(memory)
          .withTime({
            day: 2,
            hours: 0,
            minutes: 5,
          })
          .build()
      );

      expect(place?.id).toBe('trash-bin-2');
    });
  });
});
