import { Item } from '../item';
import { ItemTag } from '../item-tag';

import type { ItemDefinition } from './types';

const BOOK_DISASSEMBLY = [
  {
    item: Item.WastePaper,
    count: 1,
  },
] as const;

/** Описания всех предметов */
export const ITEM_DEFINITIONS: Readonly<Record<Item, ItemDefinition>> = {
  [Item.Money]: {
    name: 'Деньги',
    properties: {},
  },
  [Item.Bottles]: {
    name: 'Бутылки',
    properties: {
      [ItemTag.Recyclable]: true,
    },
  },
  [Item.Booze]: {
    name: 'Пойло',
    basePrice: 100,
    properties: {
      [ItemTag.Alcohol]: true,
    },
  },
  [Item.RomashkaLoaf]: {
    name: 'Батон «Ромашка»',
    basePrice: 80,
    properties: {
      [ItemTag.Satiety]: 60,
    },
  },
  [Item.SmilePizza]: {
    name: 'Пицца «Смайл»',
    basePrice: 120,
    properties: {
      [ItemTag.Satiety]: 100,
    },
  },
  [Item.WastePaper]: {
    name: 'Макулатура',
    properties: {
      [ItemTag.Recyclable]: true,
    },
  },
  [Item.UfoBook]: {
    disassembly: BOOK_DISASSEMBLY,
    name: '«Воспоминания о будущем»',
    properties: {
      [ItemTag.Recyclable]: true,
      [ItemTag.Book]: true,
    },
  },
  [Item.SpaceBook]: {
    disassembly: BOOK_DISASSEMBLY,
    name: '«Занимательная астрономия»',
    properties: {
      [ItemTag.Recyclable]: true,
      [ItemTag.Book]: true,
    },
  },
  [Item.PhysicsBook]: {
    disassembly: BOOK_DISASSEMBLY,
    name: '«Физика для самых маленьких»',
    properties: {
      [ItemTag.Recyclable]: true,
      [ItemTag.Book]: true,
    },
  },
};
