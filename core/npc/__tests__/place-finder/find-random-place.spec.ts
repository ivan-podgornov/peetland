import { Geometry } from '@peetland/geometry';
import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import type { PlaceData } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFinder } from '../../src';
import type { PlaceQuery } from '../../src';

/** Запрос мусорки, не исключённой свежим фактом placeTaken */
const TRASH_BIN_QUERY: PlaceQuery = {
  type: PlaceType.TrashBin,
  block: [
    {
      factType: 'placeTaken',
      ttlHours: 2,
    },
  ],
};

/** Создаёт мусорку в точке x на оси X */
function createTrashBin(id: string, x: number): PlaceData {
  return createPlace({
    id,
    type: PlaceType.TrashBin,
    position: Geometry.vector3(x, 0, 0),
  });
}

describe('PlaceFinder', () => {
  describe('#findRandomPlace', () => {
    it('Передаёт в рандом только места, не исключённые фактами', () => {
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
      const random = createMockedRandom(false);
      const freeBin = createTrashBin('trash-bin-2', 5);
      const finder = new PlaceFinder({
        random,
        places: createPlaces([createTrashBin('trash-bin-1', 1), freeBin]),
      });

      finder.findRandomPlace(
        TRASH_BIN_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(random.pick).toHaveBeenCalledExactlyOnceWith([freeBin]);
    });

    it('Возвращает место, которое выбрал рандом', () => {
      const random = createMockedRandom(false);
      const chosenBin = createTrashBin('trash-bin-2', 5);
      random.pick.mockReturnValue(chosenBin);
      const finder = new PlaceFinder({
        random,
        places: createPlaces([createTrashBin('trash-bin-1', 1), chosenBin]),
      });

      const place = finder.findRandomPlace(
        TRASH_BIN_QUERY,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(place).toBe(chosenBin);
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
      const finder = new PlaceFinder({
        random: createMockedRandom(false),
        places: createPlaces([createTrashBin('trash-bin-1', 1)]),
      });

      const place = finder.findRandomPlace(
        TRASH_BIN_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(place).toBeUndefined();
    });

    it('Если все места запрошенного типа исключены фактами, в рандом не обращается', () => {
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
      const random = createMockedRandom(false);
      const finder = new PlaceFinder({
        random,
        places: createPlaces([createTrashBin('trash-bin-1', 1)]),
      });

      finder.findRandomPlace(
        TRASH_BIN_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(random.pick).not.toHaveBeenCalled();
    });
  });
});
