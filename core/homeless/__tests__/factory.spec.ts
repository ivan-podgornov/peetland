import { describe, expect, it } from 'vitest';

import { createHomelessTaskFactoryDeps } from '../dev';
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

  describe('#beg', () => {
    it('Возвращает BegTask', () => {
      const factory = new HomelessTaskFactory(createHomelessTaskFactoryDeps());

      const task = factory.beg();

      expect(task).toBeInstanceOf(BegTask);
    });
  });
});
