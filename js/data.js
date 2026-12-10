// ==========================================================
// data.js — данные магазина проката.
// Массив products: у всех товаров одинаковая структура.
// price — цена за сутки, weekPrice — цена за 7 суток (числа, не строки).
// ==========================================================

const CATEGORIES = {
  ps: 'PlayStation',
  xbox: 'Xbox',
  nintendo: 'Nintendo',
  board: 'Настольные игры',
};

const BADGE_TITLES = {
  hit: 'Хит',
  new: 'Новинка',
  sale: 'Акция',
};

// Промокоды: percent — скидка в процентах, fixed — фиксированная скидка в рублях
const PROMO_CODES = {
  PLAY10: { type: 'percent', value: 10, label: 'Скидка 10%' },
  FIRST: { type: 'fixed', value: 300, label: 'Скидка 300 ₽ на первый заказ' },
};

const products = [
  {
    id: 1, title: 'PlayStation 5', category: 'ps', price: 1800, weekPrice: 9000, isAvailable: true,
    badge: 'hit', minPlayers: 1, maxPlayers: 4, rating: 4.9, reviews: 48,
    description: 'PlayStation 5 запускает игры почти мгновенно, а геймпады отзываются вибрацией на каждое действие. Консоль приезжает чистой, обновлённой и настроенной — достаточно подключить к телевизору.',
    games: ['EA Sports FC 26', 'Spider-Man 2', 'God of War Ragnarök', 'Gran Turismo 7', 'It Takes Two', 'Mortal Kombat 1'],
    kit: ['Консоль PlayStation 5', '2 геймпада DualSense', 'HDMI-кабель и кабель питания', 'Зарядная станция для геймпадов'],
  },
  {
    id: 2, title: 'PlayStation 4 Pro', category: 'ps', price: 1200, weekPrice: 6000, isAvailable: true,
    badge: null, minPlayers: 1, maxPlayers: 4, rating: 4.6, reviews: 31,
    description: 'Проверенная классика с огромной библиотекой игр для компании. Поддержка 4K и стабильная работа.',
    games: ['FIFA 23', 'Uncharted 4', 'The Last of Us', 'Crash Team Racing', 'Overcooked 2'],
    kit: ['Консоль PlayStation 4 Pro', '2 геймпада DualShock 4', 'HDMI-кабель и кабель питания'],
  },
  {
    id: 3, title: 'Xbox Series X', category: 'xbox', price: 1700, weekPrice: 8500, isAvailable: true,
    badge: 'hit', minPlayers: 1, maxPlayers: 4, rating: 4.8, reviews: 36,
    description: 'Самая производительная консоль Microsoft. На время аренды подключаем подписку Game Pass Ultimate, поэтому доступны сотни игр без покупки.',
    games: ['Forza Horizon 5', 'Halo Infinite', 'Gears 5', 'Minecraft', 'Sea of Thieves', 'Hi-Fi Rush'],
    kit: ['Консоль Xbox Series X', '2 геймпада Xbox', 'Батарейки AA', 'HDMI-кабель и кабель питания'],
  },
  {
    id: 4, title: 'Xbox Series S', category: 'xbox', price: 1100, weekPrice: 5500, oldPrice: 1400, isAvailable: true,
    badge: 'sale', minPlayers: 1, maxPlayers: 4, rating: 4.5, reviews: 22,
    description: 'Компактная белая консоль занимает минимум места и отлично подходит для небольшой компании. Библиотека Game Pass доступна сразу после подключения.',
    games: ['Forza Horizon 5', 'Minecraft', 'Rocket League', 'Cuphead', 'Overcooked'],
    kit: ['Консоль Xbox Series S', '2 геймпада Xbox', 'Батарейки AA', 'HDMI-кабель и кабель питания'],
  },
  {
    id: 5, title: 'Nintendo Switch OLED', category: 'nintendo', price: 1300, weekPrice: 6500, isAvailable: true,
    badge: 'new', minPlayers: 1, maxPlayers: 4, rating: 4.9, reviews: 17,
    description: 'Гибридная консоль с яркой OLED-вставкой работает и от телевизора, и как портативная. Два съёмных контроллера Joy-Con позволяют играть вдвоём без дополнительных геймпадов.',
    games: ['Mario Kart 8 Deluxe', 'Super Smash Bros. Ultimate', 'Mario Party Superstars', 'Zelda: Tears of the Kingdom', 'Overcooked 2'],
    kit: ['Консоль Switch OLED', '2 контроллера Joy-Con', 'Док-станция и HDMI', 'Адаптер питания'],
  },
  {
    id: 6, title: 'Nintendo Switch Lite', category: 'nintendo', price: 800, weekPrice: 4000, isAvailable: false,
    badge: null, minPlayers: 1, maxPlayers: 1, rating: 4.4, reviews: 14,
    description: 'Монолитная портативная консоль без док-станции. Подойдёт для поездок и для тех, кто играет в одиночку.',
    games: ['Animal Crossing', 'Pokémon Scarlet', 'Kirby', 'Stardew Valley'],
    kit: ['Консоль Switch Lite', 'Зарядное устройство USB-C', 'Защитный чехол'],
  },
  {
    id: 7, title: 'Каркассон', category: 'board', price: 350, weekPrice: 1700, isAvailable: true,
    badge: 'hit', minPlayers: 2, maxPlayers: 5, rating: 4.8, reviews: 29,
    description: 'Выкладывайте тайлы, стройте города, дороги и монастыри и расставляйте подданных. Правила осваиваются за 10 минут, а партии каждый раз получаются разными.',
    games: ['Базовая игра', 'Дополнение «Река»'],
    kit: ['72 тайла местности', '40 фишек подданных', 'Поле подсчёта очков', 'Правила на русском'],
  },
  {
    id: 8, title: 'Диксит', category: 'board', price: 400, weekPrice: 2000, isAvailable: true,
    badge: 'new', minPlayers: 3, maxPlayers: 8, rating: 4.7, reviews: 12,
    description: 'Ведущий придумывает ассоциацию к карте, а остальные пытаются подобрать подходящую. Игра для всех, кто любит фантазировать и угадывать.',
    games: ['Базовая игра', 'Дополнение «Путешествие»'],
    kit: ['84 карты с иллюстрациями', 'Игровое поле', 'Фишки и жетоны голосования', 'Правила на русском'],
  },
  {
    id: 9, title: 'Взрывные котята', category: 'board', price: 250, weekPrice: 1200, isAvailable: true,
    badge: null, minPlayers: 2, maxPlayers: 5, rating: 4.5, reviews: 41,
    description: 'Простые правила и много смеха. Карты действий помогают избежать взрыва и подставить соперника — идеальна для вечеринки.',
    games: ['Базовая колода'],
    kit: ['56 карт', 'Правила на русском'],
  },
  {
    id: 10, title: 'Колонизаторы', category: 'board', price: 450, weekPrice: 2200, oldPrice: 550, isAvailable: true,
    badge: 'sale', minPlayers: 3, maxPlayers: 4, rating: 4.7, reviews: 25,
    description: 'Торгуйте, договаривайтесь и занимайте лучшие места на острове. Игра на 60–90 минут, которая объединяет всю компанию.',
    games: ['Базовая игра'],
    kit: ['19 шестиугольных тайлов', 'Фишки поселений, городов и дорог', 'Карточки ресурсов', 'Игральные кубики', 'Правила на русском'],
  },
  {
    id: 11, title: 'Мафия: большая компания', category: 'board', price: 300, weekPrice: 1500, isAvailable: false,
    badge: 'new', minPlayers: 6, maxPlayers: 12, rating: 4.6, reviews: 9,
    description: 'Мирные жители против мафии: днём обсуждаем, ночью действуем. Колода ролей подходит для компаний от 6 до 12 человек.',
    games: ['Базовая колода ролей'],
    kit: ['Колода ролей', 'Карточки голосования', 'Правила на русском'],
  },
  {
    id: 12, title: 'Кодовые имена', category: 'board', price: 300, weekPrice: 1500, isAvailable: true,
    badge: null, minPlayers: 2, maxPlayers: 8, rating: 4.8, reviews: 33,
    description: 'Две команды, 25 слов на столе и одно слово-подсказка. Игра на 15 минут, которую легко объяснить и хочется повторить.',
    games: ['Базовая игра'],
    kit: ['200 карточек со словами', '40 карт ключей', 'Фишки агентов', 'Песочные часы'],
  },
];
