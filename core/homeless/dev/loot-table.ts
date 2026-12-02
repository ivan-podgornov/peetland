import type { InventoryCounts, IReadonlyInventory, Item } from '@peetland/inventory';
import { vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { ILootTable } from '../src';

export type MockedLootTableOptions = {
  /** Находки, которые таблица выдаёт по очереди. По умолчанию — пустой список: улов не находится */
  finds?: Item[];
  /** Унесёт ли NPC ещё хоть что-то. По умолчанию — унесёт */
  canCarryMore?: boolean;
};

/** Мок таблицы улова (см. createMockedLootTable) */
export type MockedLootTable = Mocked<ILootTable> & {
  /**
   * Инвентари, с которыми таблицу спрашивали про следующую находку, снятые в момент вопроса. Задача
   * добавляет запланированные находки в ту же копию инвентаря, поэтому в mock.calls аргументы уже
   * изменены, а здесь — значения на момент вопроса
   */
  carried: InventoryCounts[];
};

/** Создаёт мок таблицы улова, который выдаёт переданные находки по очереди, а потом — ничего */
export function createMockedLootTable(options: MockedLootTableOptions = {}): MockedLootTable {
  const { finds = [], canCarryMore = true } = options;
  const carried: InventoryCounts[] = [];
  let next = 0;

  return {
    canCarryMore: vi.fn(() => canCarryMore),
    rollNextFind: vi.fn((inventory: IReadonlyInventory): Item | null => {
      carried.push(inventory.getAll());
      return finds[next++] ?? null;
    }),
    carried,
  };
}
