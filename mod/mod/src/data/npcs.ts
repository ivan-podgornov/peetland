import { Addiction } from '@peetland/addictions';
import { ItemId } from '@peetland/inventory';
import { Need } from '@peetland/needs';
import { NpcKind } from '@peetland/npc';
import type { NpcData } from '@peetland/npc';
import { Feeling, Trait } from '@peetland/psyche';

export const npcs: NpcData[] = [
  {
    id: 'peet',
    kind: NpcKind.Homeless,
    modelId: 230,
    // Вход в бомжарню (см. montgomery-homeless-camp в местах)
    spawnPosition: {
      x: 1271.41,
      y: 181.76,
      z: 19.44,
    },
    spawnAngle: 242,
    psyche: {
      traits: {
        [Trait.Conscientiousness]: 100,
        [Trait.Luck]: 50,
        [Trait.Optimism]: 50,
      },
      feelings: {
        [Feeling.Shame]: 0,
      },
    },
    // Денег ровно на «Ромашку», а голод срочный: бомж сразу идёт её купить и съесть, а потом без
    // денег и пойла идёт собирать бутылки
    inventory: {
      [ItemId.Money]: 80,
    },
    needs: {
      [Need.Satiety]: 20,
    },
    // Алкаш: зависимость от пойла максимальная, но только что выпил, и пока не тянет
    addictions: {
      [Addiction.Alcoholism]: {
        satisfaction: 100,
        strength: 100,
      },
    },
  },
  {
    id: 'alan',
    kind: NpcKind.Homeless,
    // Бомж с коробкой на голове (swmotr3, Boxhead)
    modelId: 137,
    // Рядом с Peet в бомжарне
    spawnPosition: {
      x: 1272.41,
      y: 181.76,
      z: 19.44,
    },
    spawnAngle: 242,
    psyche: {
      traits: {
        [Trait.Conscientiousness]: 50,
        [Trait.Luck]: 75,
        [Trait.Optimism]: 25,
      },
      feelings: {
        [Feeling.Shame]: 0,
      },
    },
    // Уфолог: сыт, только что выпил, зависимость слабая — хряпнуть не тянет, а денег и бутылок нет,
    // поэтому сразу идёт попрошайничать. Совестливость вполовину ниже Peet, так что попрошайничает
    // дольше, а удача выше — подают чаще
    inventory: {},
    needs: {
      [Need.Satiety]: 100,
    },
    addictions: {
      [Addiction.Alcoholism]: {
        satisfaction: 100,
        strength: 10,
      },
    },
  },
];
