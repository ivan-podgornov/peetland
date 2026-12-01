import type { Item } from '../item';
import { ItemTag } from '../item-tag';

/** Теги предметов и типы их значений: у тега-группы значения нет, у тега-свойства оно есть */
export type ItemProperties = {
  [ItemTag.Recyclable]: true;
  [ItemTag.Alcohol]: true;
  [ItemTag.Satiety]: number;
};

/** Описание предмета в каталоге */
export type ItemDefinition = {
  readonly name: string;
  /** Цена покупки в магазине. У предмета, который нельзя купить, поля нет */
  readonly basePrice?: number;
  /** Теги предмета */
  readonly properties: Partial<ItemProperties>;
};

/** Каталог предметов: единое место, где описаны теги и свойства всех предметов */
export interface IItemCatalog {
  /** Возвращает описание предмета */
  getDefinition(item: Item): ItemDefinition;
  /** Возвращает цену покупки предмета. У предмета, который нельзя купить, — 0 */
  getPrice(item: Item): number;
  /** Возвращает, есть ли у предмета тег */
  hasTag(item: Item, tag: ItemTag): boolean;
  /** Возвращает все предметы каталога с тегом */
  getItemsByTag(tag: ItemTag): Item[];
}
