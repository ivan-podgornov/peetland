# @peetland/places

Места мира: лагерь бездомных, места для трапезы, магазины, пункты приёма бутылок, мусорки и места,
где можно попрошайничать.

## Данные и запросы

- **Данные места** (`PlaceData`) хранятся в репозитории: тип места (`PlaceType`), координаты, где
  нужно встать, чтобы им воспользоваться, и угол, на который нужно повернуться.
- **Запросы** (`IPlaces`) — синхронные, потому что места уже загружены: места указанного типа (`ofType`),
  ближайшее место указанного типа (`findNearest`), ближайшее из переданных мест (`findNearestAmong`) и есть ли
  место указанного типа рядом (`isNear`). Запросы создаёт фабрика `PlacesFactory` из загруженных мест.

## Фильтр мест по памяти

`filter` возвращает места указанного типа, не исключённые свежими фактами из памяти NPC. Без
состояния он возвращает все места указанного типа, поэтому `ofType` работает через него.
Правило (`PlaceFilterRule`) — тип факта о месте (`PlaceFact` из `@peetland/memory`) и срок в минутах
`laterThan`: факт, запомненный позже, чем `laterThan` минут назад, исключает место, а более старый —
нет. Возраст факта считает `ITimeSpan` из `@peetland/timings`.

Что делать с отфильтрованными местами, решает вызывающий: ближайшее возвращает `findNearestAmong`,
случайное — `IRandom.pick`.

```ts
const freePlaces = places.filter(
  {
    type: PlaceType.TrashBin,
    rules: [
      { factType: 'binSearched', laterThan: 360 },
      { factType: 'placeTaken', laterThan: 120 },
    ],
  },
  state
);
const bin = places.findNearestAmong(state.self.actor.position, freePlaces);
```

## Для тестов

Точка входа `@peetland/places/dev` даёт данные места (`createPlace`), настоящие запросы к
переданным местам (`createPlaces`), мок запросов к местам (`createMockedPlaces`) и места для тестов
задач: магазин `TEST_SHOP` в начале координат и место для трапезы `TEST_MEAL_SPOT` в 10 метрах от
него, а также места с ними обоими (`createPlacesWithShopAndMealSpot`).
