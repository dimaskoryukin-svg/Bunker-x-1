const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

const professions = [
  'Врач-терапевт', 'Инженер-строитель', 'Военный медик', 'Биолог', 'Психолог',
  'Фермер-агроном', 'Пилот', 'Программист', 'Химик', 'Механик', 'Электрик',
  'Повар', 'Спасатель', 'Учитель', 'Ветеринар', 'Геолог', 'Эколог', 'Архитектор'
];

const health = [
  'Полностью здоров', 'Хроническая астма 1 степени', 'Хроническая астма 3 степени',
  'Сахарный диабет 2 типа, контролируется', 'Аллергия на антибиотики',
  'Сердечная недостаточность 1 степени', 'Сниженное зрение: -5',
  'Перелом ноги, период восстановления', 'Мигрень средней тяжести',
  'Бесплодие', 'Гипертония 2 степени', 'Частичная потеря слуха',
  'Иммунитет выше среднего', 'Редкая группа крови', 'Панические атаки в замкнутом пространстве'
];

const hobbies = [
  'Выращивание растений', 'Радиолюбительство', 'Охота и рыбалка', 'Шахматы',
  'Кулинария', 'Первая помощь', 'Ремонт техники', 'Альпинизм', 'Пение',
  'Изучение языков', 'Стрельба из лука', 'Фехтование', 'Пчеловодство',
  'Психология общения', 'Ориентирование на местности'
];

const baggage = [
  'Аптечка на 30 дней', 'Набор семян и удобрений', 'Радиостанция и батареи',
  'Ящик инструментов', 'Охотничье снаряжение без оружия', 'Фильтр для воды',
  'Запас антибиотиков', 'Ноутбук с офлайн-библиотекой', 'Солнечная панель',
  'Карта подземных коммуникаций', 'Набор консервов на месяц', 'Генератор',
  'Защитные костюмы', 'Книга по выживанию', 'Ничего полезного'
];

const facts = [
  'Умеет сохранять спокойствие в кризисе', 'Был осуждён за мошенничество',
  'Тайно боится крови', 'Имеет опыт жизни без электричества',
  'Спас трёх человек при пожаре', 'Склонен манипулировать людьми',
  'Обладает феноменальной памятью', 'Не умеет хранить секреты',
  'Знает расположение резервного склада', 'Имеет конфликтный характер',
  'Проходил курсы полевой медицины', 'Страдает бессонницей',
  'Умеет обеззараживать воду', 'Профессионально врёт',
  'Имеет иммунитет к редкому штамму вируса'
];

const traits = [
  'Лидерские качества', 'Высокая выносливость', 'Хладнокровие', 'Сильная эмпатия',
  'Агрессивность', 'Тревожность', 'Изобретательность', 'Физическая слабость',
  'Харизма', 'Недоверчивость', 'Отличная координация', 'Склонность к панике'
];

const catastrophes = [
  {
    title: 'Ядерная зима',
    description: 'После обмена ядерными ударами атмосфера заполнена пеплом. Температура резко снизилась, поверхность заражена.',
    bunker: 'Бункер рассчитан на 10 лет. Есть гидропоника, медблок и ограниченный запас топлива.'
  },
  {
    title: 'Пандемия «Химера»',
    description: 'Высокозаразный вирус уничтожил большую часть населения. Выжившие могут быть бессимптомными носителями.',
    bunker: 'Бункер герметичен на 6 лет. Есть лаборатория, но запас медикаментов ограничен.'
  },
  {
    title: 'Падение астероида',
    description: 'Удар вызвал землетрясения, пожары и многолетнее затемнение атмосферы.',
    bunker: 'Подземный комплекс уцелел, но часть помещений затоплена. Запасов на 8 лет.'
  },
  {
    title: 'Восстание искусственного интеллекта',
    description: 'Автономные системы захватили инфраструктуру. На поверхности действуют дроны и боевые машины.',
    bunker: 'Бункер не подключён к внешним сетям. Энергии хватит на 7 лет при строгой экономии.'
  },
  {
    title: 'Глобальное наводнение',
    description: 'Уровень океана вырос на сотни метров. Большая часть суши ушла под воду.',
    bunker: 'Комплекс расположен под горным массивом. Есть выход к подземному озеру и мастерская.'
  },
  {
    title: 'Супервулкан',
    description: 'Извержение покрыло континенты пеплом. Солнце почти не видно, урожаи погибли.',
    bunker: 'Система фильтрации повреждена на 20%. Запасных фильтров хватит на 5 лет.'
  },
  {
    title: 'Солнечная вспышка',
    description: 'Электромагнитный импульс уничтожил электронику и энергосети по всей планете.',
    bunker: 'Часть оборудования защищена клеткой Фарадея. Запасов пищи на 4 года.'
  },
  {
    title: 'Химическая война',
    description: 'Атмосфера заражена стойкими токсинами. Без защиты выход на поверхность смертельно опасен.',
    bunker: 'Есть 12 защитных костюмов, система очистки воздуха и химическая лаборатория.'
  }
];

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function makeCharacter() {
  return {
    gender: Math.random() > 0.5 ? 'Мужчина' : 'Женщина',
    age: Math.floor(Math.random() * 63) + 18,
    profession: randomItem(professions),
    health: randomItem(health),
    hobby: randomItem(hobbies),
    baggage: randomItem(baggage),
    fact: randomItem(facts),
    trait: randomItem(traits),
    childfree: Math.random() > 0.5 ? 'Есть дети / может иметь детей' : 'Детей нет'
  };
}

function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function publicRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    started: room.started,
    catastrophe: room.catastrophe,
    players: [...room.players.values()].map(({ id, name }) => ({ id, name }))
  };
}

function emitRoom(room) {
  io.to(room.code).emit('room:update', publicRoom(room));
}

function cleanupSocket(socket) {
  const code = socket.data.roomCode;
  if (!code || !rooms.has(code)) return;
  const room = rooms.get(code);
  room.players.delete(socket.id);

  if (room.players.size === 0) {
    rooms.delete(code);
    return;
  }

  if (room.hostId === socket.id) {
    room.hostId = room.players.keys().next().value;
  }
  emitRoom(room);
}

io.on('connection', (socket) => {
  socket.on('room:create', ({ name }, callback = () => {}) => {
    const cleanName = String(name || '').trim().slice(0, 24);
    if (!cleanName) return callback({ ok: false, error: 'Введите имя игрока' });

    cleanupSocket(socket);
    const code = makeCode();
    const room = {
      code,
      hostId: socket.id,
      started: false,
      catastrophe: null,
      players: new Map()
    };
    room.players.set(socket.id, { id: socket.id, name: cleanName, character: null });
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    callback({ ok: true, room: publicRoom(room), playerId: socket.id });
    emitRoom(room);
  });

  socket.on('room:join', ({ name, code }, callback = () => {}) => {
    const cleanName = String(name || '').trim().slice(0, 24);
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!cleanName) return callback({ ok: false, error: 'Введите имя игрока' });
    if (!room) return callback({ ok: false, error: 'Комната не найдена' });
    if (room.started) return callback({ ok: false, error: 'Игра уже началась' });
    if (room.players.size >= 20) return callback({ ok: false, error: 'Комната заполнена' });
    if ([...room.players.values()].some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) {
      return callback({ ok: false, error: 'Такое имя уже занято' });
    }

    cleanupSocket(socket);
    room.players.set(socket.id, { id: socket.id, name: cleanName, character: null });
    socket.join(cleanCode);
    socket.data.roomCode = cleanCode;
    callback({ ok: true, room: publicRoom(room), playerId: socket.id });
    emitRoom(room);
  });

  socket.on('game:start', (_, callback = () => {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return callback({ ok: false, error: 'Комната не найдена' });
    if (room.hostId !== socket.id) return callback({ ok: false, error: 'Только ведущий может начать игру' });
    if (room.players.size < 2) return callback({ ok: false, error: 'Нужно минимум 2 игрока' });

    room.started = true;
    room.catastrophe = randomItem(catastrophes);
    room.players.forEach((player, playerId) => {
      player.character = makeCharacter();
      io.to(playerId).emit('game:character', player.character);
    });
    io.to(room.code).emit('game:started', publicRoom(room));
    callback({ ok: true });
  });

  socket.on('game:restart', (_, callback = () => {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return callback({ ok: false, error: 'Недостаточно прав' });
    room.started = false;
    room.catastrophe = null;
    room.players.forEach((player) => { player.character = null; });
    io.to(room.code).emit('game:reset', publicRoom(room));
    emitRoom(room);
    callback({ ok: true });
  });

  socket.on('disconnect', () => cleanupSocket(socket));
});

server.listen(PORT, () => {
  console.log(`Bunker-X запущен: http://localhost:${PORT}`);
});
