import { applyPlanEffects, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { ItemId } from '@peetland/inventory';
import { ActivityType, Need } from '@peetland/needs';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it, vi } from 'vitest';

import { createEatTask, createNpcTaskFactory } from '../../dev';

describe('EatTask', () => {
  describe('Метод eat-food', () => {
    describe('Задачи', () => {
      it('Планирует проиграть анимацию, отнять еду и сообщить потребностям одной транзакцией', () => {
        const task = createEatTask({ food: ItemId.SmilePizza });
        const state = new NpcStateBuilder().withInventory({ [ItemId.SmilePizza]: 1 }).build();

        expect(planTree(planSteps(task, state) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .transaction('eat', 'eat-food', (eat) =>
              eat.primitive('play-animation').primitive('remove-item').primitive('needs-perform')
            )
            .build()
        );
      });

      it.each<ItemId>([ItemId.RomashkaLoaf, ItemId.SmilePizza])(
        'Ест %s анимацией eat-pizza',
        (food) => {
          const playAnimation = vi.fn();

          createEatTask({ food }, createNpcTaskFactory({ playAnimation }));

          expect(playAnimation).toHaveBeenCalledExactlyOnceWith({ animation: 'eat-pizza' });
        }
      );

      it('Если анимация еды не учтена, выбрасывает ошибку', () => {
        function create() {
          return createEatTask({ food: ItemId.Booze });
        }

        expect(create).toThrowError('Анимация еды для предмета booze не учтена');
      });

      it('Отнимает одну штуку той еды, которую съел NPC', () => {
        const removeItem = vi.fn();

        createEatTask({ food: ItemId.RomashkaLoaf }, createNpcTaskFactory({ removeItem }));

        expect(removeItem).toHaveBeenCalledExactlyOnceWith({
          item: ItemId.RomashkaLoaf,
          count: 1,
        });
      });

      it('Сообщает потребностям, что NPC поел эту еду', () => {
        const needsPerform = vi.fn();

        createEatTask({ food: ItemId.RomashkaLoaf }, createNpcTaskFactory({ needsPerform }));

        expect(needsPerform).toHaveBeenCalledExactlyOnceWith({
          type: ActivityType.Eat,
          details: { food: ItemId.RomashkaLoaf },
        });
      });

      it('По плану еда пропадает из инвентаря, а сытость растёт', () => {
        const task = createEatTask({ food: ItemId.SmilePizza });
        const state = new NpcStateBuilder()
          .withInventory({ [ItemId.SmilePizza]: 1 })
          .withNeeds((needs) => needs.withValue(Need.Satiety, 0).build())
          .build();

        const after = applyPlanEffects(task, state);

        expect(after.self.inventory.has(ItemId.SmilePizza)).toBe(false);
        expect(after.self.needs.get(Need.Satiety, after.world.time)).toBeGreaterThan(0);
      });
    });
  });
});
