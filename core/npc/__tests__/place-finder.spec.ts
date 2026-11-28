import { Geometry } from '@peetland/geometry';
import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import type { PlaceData } from '@peetland/places';
import { createPlaces } from '@peetland/places/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../dev';
import { PlaceFinder } from '../src';
import type { PlaceBlockRule, PlaceQuery } from '../src';

/** Момент, в котором находится NPC: второй день, 14:30 */
const NOW = {
  day: 2,
  hours: 14,
  minutes: 30,
};

/** Правило: свежий факт `placeTaken` портит место два часа */
const PLACE_TAKEN_RULE: PlaceBlockRule = {
  factType: 'placeTaken',
  ttlHours: 2,
};

/** Правило: свежий факт `binSearched` портит место шесть часов */
const BIN_SEARCHED_RULE: PlaceBlockRule = {
  factType: 'binSearched',
  ttlHours: 6,
};

/** Создаёт место типа type в точке x на оси X: расстояние от начала координат равно x */
function createPlace(id: string, type: PlaceType, x: number): PlaceData {
  return {
    id,
    type,
    position: Geometry.vector3(x, 0, 0),
    angle: 0,
  };
}

/** Создаёт PlaceFinder с моком рандома: pick по умолчанию возвращает первый элемент */
function createPlaceFinder(places: readonly PlaceData[]) {
  const random = createMockedRandom(false);

  return {
    random,
    finder: new PlaceFinder({
      places: createPlaces(places),
      random,
      geometry: new Geometry(),
    }),
  };
}

/** Создаёт состояние NPC с памятью и временем time: NPC стоит в начале координат */
function createState(memory: Memory, time = NOW) {
  return new NpcStateBuilder().withMemory(memory).withTime(time).build();
}

describe('PlaceFinder', () => {
  describe('#find', () => {
    it('Возвращает ближайшее к актору место из подходящих', () => {
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(new Memory()));

      expect(place?.id).toBe('trash-bin-1');
    });

    it('Место с фактом placeTaken свежее двух часов не подбирается', () => {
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
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(memory));

      expect(place?.id).toBe('trash-bin-2');
    });

    it('Мусорка с фактом binSearched свежее шести часов не подбирается', () => {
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
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [BIN_SEARCHED_RULE],
      };

      const place = finder.find(query, createState(memory));

      expect(place?.id).toBe('trash-bin-2');
    });

    it('Факт старше TTL место не портит', () => {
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
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(memory));

      expect(place?.id).toBe('trash-bin-1');
    });

    it('Факт про другое место место не портит', () => {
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
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(memory));

      expect(place?.id).toBe('trash-bin-1');
    });

    it('Возраст факта через полночь считается от смены дня', () => {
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
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [BIN_SEARCHED_RULE],
      };

      const place = finder.find(
        query,
        createState(memory, {
          day: 2,
          hours: 0,
          minutes: 5,
        })
      );

      expect(place?.id).toBe('trash-bin-2');
    });

    it('Если подходящих мест нет, возвращает undefined', () => {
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
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'trash-bin-2' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const { finder } = createPlaceFinder([
        createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        createPlace('trash-bin-2', PlaceType.TrashBin, 5),
      ]);
      const query: PlaceQuery = {
        type: PlaceType.TrashBin,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(memory));

      expect(place).toBeUndefined();
    });

    it('Если мест такого типа нет, возвращает undefined', () => {
      const { finder } = createPlaceFinder([createPlace('trash-bin-1', PlaceType.TrashBin, 1)]);
      const query: PlaceQuery = {
        type: PlaceType.BeggingSpot,
        mode: 'nearest',
        block: [PLACE_TAKEN_RULE],
      };

      const place = finder.find(query, createState(new Memory()));

      expect(place).toBeUndefined();
    });

    describe('с режимом random', () => {
      it('Передаёт в рандом только подходящие места', () => {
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
        const trashBin1 = createPlace('trash-bin-1', PlaceType.TrashBin, 1);
        const trashBin2 = createPlace('trash-bin-2', PlaceType.TrashBin, 5);
        const trashBin3 = createPlace('trash-bin-3', PlaceType.TrashBin, 10);
        const { finder, random } = createPlaceFinder([trashBin1, trashBin2, trashBin3]);
        const query: PlaceQuery = {
          type: PlaceType.TrashBin,
          mode: 'random',
          block: [PLACE_TAKEN_RULE],
        };

        finder.find(query, createState(memory));

        expect(random.pick).toHaveBeenCalledExactlyOnceWith([trashBin2, trashBin3]);
      });

      it('Возвращает место, которое выбрал рандом', () => {
        const trashBin1 = createPlace('trash-bin-1', PlaceType.TrashBin, 1);
        const trashBin2 = createPlace('trash-bin-2', PlaceType.TrashBin, 5);
        const { finder, random } = createPlaceFinder([trashBin1, trashBin2]);
        random.pick.mockReturnValue(trashBin2);
        const query: PlaceQuery = {
          type: PlaceType.TrashBin,
          mode: 'random',
          block: [PLACE_TAKEN_RULE],
        };

        const place = finder.find(query, createState(new Memory()));

        expect(place).toBe(trashBin2);
      });

      it('Если подходящих мест нет, возвращает undefined', () => {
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
        const { finder } = createPlaceFinder([createPlace('trash-bin-1', PlaceType.TrashBin, 1)]);
        const query: PlaceQuery = {
          type: PlaceType.TrashBin,
          mode: 'random',
          block: [PLACE_TAKEN_RULE],
        };

        const place = finder.find(query, createState(memory));

        expect(place).toBeUndefined();
      });

      it('Если подходящих мест нет, в рандом не обращается', () => {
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
        const { finder, random } = createPlaceFinder([
          createPlace('trash-bin-1', PlaceType.TrashBin, 1),
        ]);
        const query: PlaceQuery = {
          type: PlaceType.TrashBin,
          mode: 'random',
          block: [PLACE_TAKEN_RULE],
        };

        finder.find(query, createState(memory));

        expect(random.pick).not.toHaveBeenCalled();
      });
    });
  });
});
