import { ItemId } from '@peetland/inventory';
import { createNpcContext, NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it } from 'vitest';

import { AddItemTask } from '../src/add-item-task';

describe('AddItemTask', () => {
  describe('#start', () => {
    it('Добавляет предмет в инвентарь', () => {
      const context = createNpcContext();
      context.inventory.set(ItemId.Booze, 1);
      const task = new AddItemTask({
        item: ItemId.Booze,
        count: 2,
      });

      task.start(NpcStateBuilder.default(), context);

      expect(context.inventory.get(ItemId.Booze)).toBe(3);
    });

    it("Возвращает 'success'", () => {
      const task = new AddItemTask({
        item: ItemId.Booze,
        count: 1,
      });

      const result = task.start(NpcStateBuilder.default(), createNpcContext());

      expect(result).toBe('success');
    });
  });

  describe('#applyEffects', () => {
    it('Не меняет то, что NPC знает о мире', () => {
      const task = new AddItemTask({
        item: ItemId.Booze,
        count: 1,
      });

      const state = NpcStateBuilder.default();

      expect(task.applyEffects(state).world).toBe(state.world);
    });

    it('Увеличивает количество предмета в состоянии', () => {
      const task = new AddItemTask({
        item: ItemId.Booze,
        count: 1,
      });

      const state = task.applyEffects(
        new NpcStateBuilder().withInventory({ [ItemId.Booze]: 2 }).build()
      );

      expect(state.self.inventory.getAll()).toStrictEqual({ [ItemId.Booze]: 3 });
    });

    it('Если предмета в состоянии не было, добавляет его', () => {
      const task = new AddItemTask({
        item: ItemId.Booze,
        count: 1,
      });

      const state = task.applyEffects(
        new NpcStateBuilder().withInventory({ [ItemId.Money]: 5 }).build()
      );

      expect(state.self.inventory.getAll()).toStrictEqual({
        [ItemId.Money]: 5,
        [ItemId.Booze]: 1,
      });
    });
  });
});
