import type { Item } from '../item';
import type { ItemId } from '../item-id';
import { ItemTag } from '../item-tag';

/** Теги предметов и типы их значений: у тега-группы значения нет, у тега-свойства оно есть */
export type ItemProperties = {
  [ItemTag.Recyclable]: true;
  [ItemTag.Alcohol]: true;
  [ItemTag.Satiety]: number;
  [ItemTag.Book]: true;
  [ItemTag.Title]: string;
};

/** Описание предмета в каталоге */
export type ItemDefinition = {
  readonly id: ItemId;
  readonly type: Item;
  readonly name: string;
  /**
   * Базовая цена предмета: цена в магазине считается от неё и может быть выше. У предмета, который
   * нельзя купить, поля нет
   */
  readonly basePrice?: number;
  /** Теги предмета */
  readonly properties: Partial<ItemProperties>;
};

/** Каталог предметов: единое место, где описаны теги и свойства всех предметов */
export interface IItemCatalog {
  /** Возвращает описание предмета */
  getDefinition(item: ItemId): ItemDefinition;
  /** Возвращает базовую цену предмета. У предмета, который нельзя купить, — 0 */
  getBasePrice(item: ItemId): number;
  /** Возвращает, есть ли у предмета тег */
  hasTag(item: ItemId, tag: ItemTag): boolean;
  /** Возвращает все предметы каталога с тегом */
  getItemsByTag(tag: ItemTag): ItemId[];
}
