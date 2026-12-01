import { Item, ItemTag } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import { ActivityType, Need, Needs } from '@peetland/needs';
import type { NpcState } from '@peetland/npc';

/**
 * Выбирает оптимальную еду: ту, у которой лучше соотношение питательности и базовой цены.
 * Питательность считается от сытости, при которой NPC съест еду: то, что не влезет сверх максимума
 * сытости, не считается. Если соотношение одинаковое, выбирает ту, что питательнее
 */
export interface IFoodChooser {
  /**
   * Выбирает оптимальную еду из инвентаря NPC
   * @param satiety - сытость, при которой NPC съест еду
   * @returns null, если еды в инвентаре нет
   */
  chooseFromInventory(state: NpcState, satiety: number): Item | null;
  /**
   * Выбирает оптимальную еду из магазина, на которую NPC хватает денег
   * @param satiety - сытость, при которой NPC съест еду
   * @returns null, если денег не хватает ни на какую еду
   */
  chooseToBuy(state: NpcState, satiety: number): Item | null;
}

export type FoodChooserDeps = {
  /** Описывает предметы: какие из них еда и почём */
  itemCatalog: IItemCatalog;
};

export class FoodChooser implements IFoodChooser {
  private readonly itemCatalog: IItemCatalog;

  constructor(deps: FoodChooserDeps) {
    this.itemCatalog = deps.itemCatalog;
  }

  chooseFromInventory(state: NpcState, satiety: number): Item | null {
    const foods = state.self.inventory.getItemsByTag(ItemTag.Satiety);

    return this.chooseOptimal(state, satiety, foods);
  }

  chooseToBuy(state: NpcState, satiety: number): Item | null {
    const money = state.self.inventory.get(Item.Money);
    const foods = this.itemCatalog.getItemsByTag(ItemTag.Satiety).filter((item) => {
      const { basePrice } = this.itemCatalog.getDefinition(item);

      // Еда без базовой цены не продаётся
      return basePrice !== undefined && basePrice <= money;
    });

    return this.chooseOptimal(state, satiety, foods);
  }

  private chooseOptimal(state: NpcState, satiety: number, foods: readonly Item[]): Item | null {
    const [first, ...rest] = foods;

    if (first === undefined) {
      return null;
    }

    return rest.reduce((best, food) => {
      const nutrition = this.nutritionWithoutOvereating(state, satiety, food);
      const bestNutrition = this.nutritionWithoutOvereating(state, satiety, best);
      const perDollar = nutrition / this.basePrice(food);
      const bestPerDollar = bestNutrition / this.basePrice(best);
      const better =
        perDollar > bestPerDollar || (perDollar === bestPerDollar && nutrition > bestNutrition);

      return better ? food : best;
    }, first);
  }

  /** Базовая цена еды, по которой она сравнивается. Еда, которую нельзя купить, бесплатна */
  private basePrice(item: Item): number {
    return this.itemCatalog.getDefinition(item).basePrice ?? 0;
  }

  /** Сколько сытости восполнит еда, если съесть её при сытости satiety, без того, что не влезет */
  private nutritionWithoutOvereating(state: NpcState, satiety: number, food: Item): number {
    const gain = state.self.needs.getGain(Need.Satiety, {
      type: ActivityType.Eat,
      details: { food },
    });

    return Math.max(0, Math.min(gain, Needs.MAX_NEED - satiety));
  }
}
