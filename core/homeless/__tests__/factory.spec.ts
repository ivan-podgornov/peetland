import { planSteps } from '@peetland/htn/dev';
import { ItemCatalog, ItemTag } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it, vi } from 'vitest';

import { createHomelessTaskFactoryDeps, createPlacesWithTrashBins } from '../dev';
import { BegTask } from '../src/beg-task';
import { DigThroughTrashTask } from '../src/dig-through-trash-task';
import { HomelessTaskFactory } from '../src/factory';
import { SellBottlesTask } from '../src/sell-bottles-task';

describe('HomelessTaskFactory', () => {
  describe('#sellBottles', () => {
    it('Возвращает SellBottlesTask', () => {
      const factory = new HomelessTaskFactory(createHomelessTaskFactoryDeps());

      const task = factory.sellBottles();

      expect(task).toBeInstanceOf(SellBottlesTask);
    });
  });

  describe('#digThroughTrash', () => {
    it('Возвращает DigThroughTrashTask', () => {
      const factory = new HomelessTaskFactory(createHomelessTaskFactoryDeps());

      const task = factory.digThroughTrash();

      expect(task).toBeInstanceOf(DigThroughTrashTask);
    });
  });

  describe('Зависимости таблицы находок', () => {
    it('Таблица находок по умолчанию собирается по каталогу предметов из зависимостей', () => {
      const catalog = new ItemCatalog();
      vi.spyOn(catalog, 'getItemsByTag');
      const factory = new HomelessTaskFactory(
        createHomelessTaskFactoryDeps({
          catalog,
          places: createPlacesWithTrashBins(),
        })
      );

      planSteps(factory.digThroughTrash(), NpcStateBuilder.default());

      expect(catalog.getItemsByTag).toHaveBeenCalledWith(ItemTag.Book);
    });
  });

  describe('#beg', () => {
    it('Возвращает BegTask', () => {
      const factory = new HomelessTaskFactory(createHomelessTaskFactoryDeps());

      const task = factory.beg();

      expect(task).toBeInstanceOf(BegTask);
    });
  });
});
