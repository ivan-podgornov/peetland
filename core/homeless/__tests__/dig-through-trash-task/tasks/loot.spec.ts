import { plan } from '@peetland/htn/dev';
import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import type { InventoryCounts } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import type { IRandom } from '@peetland/random';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createInventoryFullOfLoot,
  createPlacesWithTrashBins,
} from '../../../dev';
import {
  BOOK_LOOT_WEIGHT,
  BOTTLE_LOOT_WEIGHT,
  MAX_BOTTLES,
  MAX_WASTE_PAPER,
  WASTE_PAPER_LOOT_WEIGHT,
} from '../../../src/constants';

/** Книги из настоящего каталога: по тегу книги их находит и таблица улова */
const BOOKS = new ItemCatalog().getItemsByTag(ItemTag.Book);
/** Вес каждой книги: книги делят вес книг поровну */
const BOOK_WEIGHT = BOOK_LOOT_WEIGHT / BOOKS.length;

/** Записи таблицы улова в том виде, в каком их получает pickWeighted */
const LOOT_WEIGHTS = [
  {
    value: Item.Bottles,
    weight: BOTTLE_LOOT_WEIGHT,
  },
  {
    value: Item.WastePaper,
    weight: WASTE_PAPER_LOOT_WEIGHT,
  },
  ...BOOKS.map((item) => ({
    value: item,
    weight: BOOK_WEIGHT,
  })),
];

/** Планирует заход с переданным инвентарём и источником случайных чисел. Возвращает мок addItem */
function planWithLoot(inventory: InventoryCounts, random: IRandom) {
  const addItem = vi.fn(() => createStubNpcTask('add-item'));
  const task = createDigThroughTrashTask(
    createPlacesWithTrashBins(),
    createNpcTaskFactory({ addItem }),
    random
  );

  plan(task, new NpcStateBuilder().withInventory(inventory).build());

  return addItem;
}

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Улов', () => {
      it('Первую находку разыгрывает по всей таблице: каждый предмет — со своим весом', () => {
        const random = createMockedRandom(false);

        planWithLoot({}, random);

        expect(random.pickWeighted).toHaveBeenNthCalledWith(1, LOOT_WEIGHTS);
      });

      it('Если предмет некуда уносить, он не участвует в розыгрыше', () => {
        const random = createMockedRandom(false);

        planWithLoot(
          {
            ...createInventoryFullOfLoot(),
            [Item.Bottles]: MAX_BOTTLES - 1,
          },
          random
        );

        expect(random.pickWeighted).toHaveBeenCalledExactlyOnceWith([
          {
            value: Item.Bottles,
            weight: BOTTLE_LOOT_WEIGHT,
          },
        ]);
      });

      it('Если помещается только макулатура, находит макулатуру', () => {
        const addItem = planWithLoot(
          {
            ...createInventoryFullOfLoot(),
            [Item.WastePaper]: MAX_WASTE_PAPER - 1,
          },
          createMockedRandom(false)
        );

        expect(addItem).toHaveBeenCalledExactlyOnceWith({
          item: Item.WastePaper,
          count: 1,
        });
      });

      it('Если помещается только одна книга, находит её', () => {
        const addItem = planWithLoot(
          {
            ...createInventoryFullOfLoot(),
            [Item.SpaceBook]: 0,
          },
          createMockedRandom(false)
        );

        expect(addItem).toHaveBeenCalledExactlyOnceWith({
          item: Item.SpaceBook,
          count: 1,
        });
      });

      it('Находки захода учитывают друг друга: найденную книгу больше не разыгрывают', () => {
        const random = createMockedRandom(false);
        random.pickWeighted.mockReturnValueOnce(Item.UfoBook);
        // Бутылки и макулатура на пределе, все книги свободны: три находки — по одной на каждую книгу
        const addItem = planWithLoot(
          {
            ...createInventoryFullOfLoot(),
            [Item.UfoBook]: 0,
            [Item.SpaceBook]: 0,
            [Item.PhysicsBook]: 0,
          },
          random
        );

        expect(random.pickWeighted).toHaveBeenNthCalledWith(2, [
          {
            value: Item.SpaceBook,
            weight: BOOK_WEIGHT,
          },
          {
            value: Item.PhysicsBook,
            weight: BOOK_WEIGHT,
          },
        ]);
        expect(addItem).toHaveBeenNthCalledWith(1, {
          item: Item.UfoBook,
          count: 1,
        });
      });
    });
  });
});
