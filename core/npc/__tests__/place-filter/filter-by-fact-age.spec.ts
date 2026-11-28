import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFilter } from '../../src';
import type { PlaceQuery } from '../../src';

/** Запрос мест типа магазин, не исключённых свежим фактом placeTaken */
const SHOP_QUERY: PlaceQuery = {
  type: PlaceType.Shop,
  block: [
    {
      factType: 'placeTaken',
      ttlHours: 2,
    },
  ],
};

describe('PlaceFilter', () => {
  describe('#filter', () => {
    it('Если в памяти нет фактов о месте, место проходит фильтр', () => {
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(places).toEqual([shop]);
    });

    it('Если память содержит факт о месте старше TTL, место проходит фильтр', () => {
      const now = {
        day: 2,
        hours: 14,
        minutes: 30,
      };
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 2,
          hours: 11,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(places).toEqual([shop]);
    });

    it('Если память содержит факт о месте свежее TTL, место отфильтровывается', () => {
      const now = {
        day: 2,
        hours: 14,
        minutes: 30,
      };
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(places).toEqual([]);
    });

    it('Если память содержит факт о месте, запомненный до полуночи, возраст факта считается от смены дня', () => {
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 1,
          hours: 23,
          minutes: 50,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder()
          .withMemory(memory)
          .withTime({
            day: 2,
            hours: 0,
            minutes: 5,
          })
          .build()
      );

      expect(places).toEqual([]);
    });
  });
});
