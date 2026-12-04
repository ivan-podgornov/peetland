import { Item } from '../item';
import { ItemId } from '../item-id';
import { ItemTag } from '../item-tag';

import type { ItemDefinition } from './types';

type DefinitionData = Omit<ItemDefinition, 'id'>;

/** Свойства предметов по стабильному ID описания */
export const ITEM_DEFINITIONS: Readonly<Record<ItemId, DefinitionData>> = {
  [ItemId.Money]: {
    type: Item.Money,
    name: 'Деньги',
    properties: {},
  },
  [ItemId.Bottles]: {
    type: Item.Bottles,
    name: 'Бутылки',
    properties: {
      [ItemTag.Recyclable]: true,
    },
  },
  [ItemId.Booze]: {
    type: Item.Booze,
    name: 'Пойло',
    basePrice: 100,
    properties: {
      [ItemTag.Alcohol]: true,
    },
  },
  [ItemId.RomashkaLoaf]: {
    type: Item.RomashkaLoaf,
    name: 'Батон «Ромашка»',
    basePrice: 80,
    properties: {
      [ItemTag.Satiety]: 60,
    },
  },
  [ItemId.SmilePizza]: {
    type: Item.SmilePizza,
    name: 'Пицца «Смайл»',
    basePrice: 120,
    properties: {
      [ItemTag.Satiety]: 100,
    },
  },
  [ItemId.WastePaper]: {
    type: Item.WastePaper,
    name: 'Макулатура',
    properties: {
      [ItemTag.Recyclable]: true,
    },
  },
  [ItemId.UfoBook]: book('Воспоминания о будущем'),
  [ItemId.SpaceBook]: book('Занимательная астрономия'),
  [ItemId.PhysicsBook]: book('Физика для самых маленьких'),
};

/** Описание издания книги по её названию */
function book(title: string): DefinitionData {
  return {
    type: Item.Book,
    name: `«${title}»`,
    properties: {
      [ItemTag.Title]: title,
      [ItemTag.Book]: true,
      [ItemTag.Recyclable]: true,
    },
  };
}
