import type { ContentPack, LetterContent } from "./content";
import { LETTER_IDS, type LetterId } from "./letters";

export type DemoVariant = "primary" | "alternate";

type DemoLetter = {
  wordRu: string;
  rhyme: string;
  imageKey: string;
};

const DEMO_LETTERS_PRIMARY: Record<LetterId, DemoLetter> = {
  а: { wordRu: "Арбуз", rhyme: "Арбуз сладкий, как мед.", imageKey: "images/generated/set-2/01-watermelon.webp" },
  б: { wordRu: "Банан", rhyme: "Банан желтый и большой.", imageKey: "images/generated/set-2/02-banana.webp" },
  в: { wordRu: "Виноград", rhyme: "Виноград растет на ветке.", imageKey: "images/generated/set-2/03-bunch-of-grapes.webp" },
  г: { wordRu: "Гриб", rhyme: "Гриб стоит под елкой.", imageKey: "images/generated/set-2/04-mushroom.webp" },
  д: { wordRu: "Дом", rhyme: "Дом стоит у реки.", imageKey: "images/generated/set-2/05-house.webp" },
  е: { wordRu: "Ель", rhyme: "Ель зеленая в лесу.", imageKey: "images/generated/set-2/06-fir-tree.webp" },
  ё: { wordRu: "Ёж", rhyme: "Ёж несет грибок домой.", imageKey: "images/generated/set-2/07-hedgehog.webp" },
  ж: { wordRu: "Жук", rhyme: "Жук летит над лугом.", imageKey: "images/generated/set-2/08-beetle.webp" },
  з: { wordRu: "Зебра", rhyme: "Зебра скачет по дорожке.", imageKey: "images/generated/set-2/09-zebra.webp" },
  и: { wordRu: "Ирис", rhyme: "Ирис нежный и красивый.", imageKey: "images/generated/set-2/10-iris-flower.webp" },
  й: { wordRu: "Йогурт", rhyme: "Йогурт вкусный и полезный.", imageKey: "images/generated/set-2/11-yogurt-cup.webp" },
  к: { wordRu: "Кот", rhyme: "Кот мурлычет у окна.", imageKey: "images/generated/set-2/12-cat.webp" },
  л: { wordRu: "Лиса", rhyme: "Лиса бежит по лесу.", imageKey: "images/generated/set-2/13-fox.webp" },
  м: { wordRu: "Медведь", rhyme: "Медведь любит малину.", imageKey: "images/generated/set-2/14-bear.webp" },
  н: { wordRu: "Нос", rhyme: "Нос дышит и чихает.", imageKey: "images/generated/set-2/15-nose.webp" },
  о: { wordRu: "Окно", rhyme: "Окно светится от солнца.", imageKey: "images/generated/set-2/16-window.webp" },
  п: { wordRu: "Пингвин", rhyme: "Пингвин живет во льдах.", imageKey: "images/generated/set-2/17-penguin.webp" },
  р: { wordRu: "Рыба", rhyme: "Рыба плавает в воде.", imageKey: "images/generated/set-2/18-fish.webp" },
  с: { wordRu: "Сова", rhyme: "Сова сидит на дубе.", imageKey: "images/generated/set-2/19-owl.webp" },
  т: { wordRu: "Тигр", rhyme: "Тигр рычит в зоопарке.", imageKey: "images/generated/set-2/20-tiger.webp" },
  у: { wordRu: "Утка", rhyme: "Утка плавает в пруду.", imageKey: "images/generated/set-2/21-duck.webp" },
  ф: { wordRu: "Филин", rhyme: "Филин ухает ночью.", imageKey: "images/generated/set-2/22-eagle-owl.webp" },
  х: { wordRu: "Хлеб", rhyme: "Хлеб румяный на столе.", imageKey: "images/generated/set-2/23-loaf-of-bread.webp" },
  ц: { wordRu: "Цыплёнок", rhyme: "Цыплёнок пискнул в гнезде.", imageKey: "images/generated/set-2/24-chick.webp" },
  ч: { wordRu: "Черепаха", rhyme: "Черепаха медленно идет.", imageKey: "images/generated/set-2/25-turtle.webp" },
  ш: { wordRu: "Шапка", rhyme: "Шапка греет в холода.", imageKey: "images/generated/set-2/26-winter-hat.webp" },
  щ: { wordRu: "Щенок", rhyme: "Щенок весело виляет хвостом.", imageKey: "images/generated/set-2/27-puppy.webp" },
  ъ: { wordRu: "Съел", rhyme: "Съел пирог и выпил чай.", imageKey: "images/generated/set-2/28-pie.webp" },
  ы: { wordRu: "Сыр", rhyme: "Сыр лежит на тарелке.", imageKey: "images/generated/set-2/29-cheese-wedge.webp" },
  ь: { wordRu: "Моль", rhyme: "Моль летает у окна.", imageKey: "images/generated/set-2/30-moth.webp" },
  э: { wordRu: "Эскимо", rhyme: "Эскимо холодное и сладкое.", imageKey: "images/generated/set-2/31-ice-cream-on-a-stick.webp" },
  ю: { wordRu: "Юла", rhyme: "Юла кружится и поет.", imageKey: "images/generated/set-2/32-spinning-top.webp" },
  я: { wordRu: "Яблоко", rhyme: "Яблоко растет в саду.", imageKey: "images/generated/set-2/33-apple.webp" },
};

const DEMO_LETTERS_ALTERNATE: Record<LetterId, DemoLetter> = {
  а: { wordRu: "Ананас", rhyme: "Ананас растет на юге.", imageKey: "images/generated/set-1/01-pineapple.webp" },
  б: { wordRu: "Белка", rhyme: "Белка прячет свой орех.", imageKey: "images/generated/set-1/02-squirrel.webp" },
  в: { wordRu: "Волк", rhyme: "Волк гуляет по лесу.", imageKey: "images/generated/set-1/03-wolf.webp" },
  г: { wordRu: "Гусь", rhyme: "Гусь гогочет у пруда.", imageKey: "images/generated/set-1/04-goose.webp" },
  д: { wordRu: "Дятел", rhyme: "Дятел стучит по стволу.", imageKey: "images/generated/set-1/05-woodpecker.webp" },
  е: { wordRu: "Енот", rhyme: "Енот любит чистоту.", imageKey: "images/generated/set-1/06-raccoon.webp" },
  ё: { wordRu: "Ёлка", rhyme: "Ёлка выросла в лесу.", imageKey: "images/generated/set-1/07-decorated-new-year-fir-tree.webp" },
  ж: { wordRu: "Жираф", rhyme: "Жираф тянется к листве.", imageKey: "images/generated/set-1/08-giraffe.webp" },
  з: { wordRu: "Заяц", rhyme: "Заяц скачет по траве.", imageKey: "images/generated/set-1/09-hare.webp" },
  и: { wordRu: "Индюк", rhyme: "Индюк важно ходит по двору.", imageKey: "images/generated/set-1/10-turkey.webp" },
  й: { wordRu: "Йод", rhyme: "Йод стоит в аптечке.", imageKey: "images/generated/set-1/11-iodine-bottle.webp" },
  к: { wordRu: "Крот", rhyme: "Крот роет под землей.", imageKey: "images/generated/set-1/12-mole.webp" },
  л: { wordRu: "Лось", rhyme: "Лось вышел на опушку.", imageKey: "images/generated/set-1/13-moose.webp" },
  м: { wordRu: "Мышь", rhyme: "Мышь грызет зерно.", imageKey: "images/generated/set-1/14-mouse.webp" },
  н: { wordRu: "Носорог", rhyme: "Носорог живет в саванне.", imageKey: "images/generated/set-1/15-rhinoceros.webp" },
  о: { wordRu: "Орел", rhyme: "Орел парит в небе.", imageKey: "images/generated/set-1/16-eagle.webp" },
  п: { wordRu: "Пчела", rhyme: "Пчела собирает мед.", imageKey: "images/generated/set-1/17-bee.webp" },
  р: { wordRu: "Рак", rhyme: "Рак пятится назад.", imageKey: "images/generated/set-1/18-crab.webp" },
  с: { wordRu: "Слон", rhyme: "Слон пьет воду хоботом.", imageKey: "images/generated/set-1/19-elephant.webp" },
  т: { wordRu: "Тюлень", rhyme: "Тюлень лежит на льду.", imageKey: "images/generated/set-1/20-seal.webp" },
  у: { wordRu: "Улитка", rhyme: "Улитка носит свой дом.", imageKey: "images/generated/set-1/21-snail.webp" },
  ф: { wordRu: "Фазан", rhyme: "Фазан распустил хвост.", imageKey: "images/generated/set-1/22-pheasant.webp" },
  х: { wordRu: "Хомяк", rhyme: "Хомяк прячет зерна в щеки.", imageKey: "images/generated/set-1/23-hamster.webp" },
  ц: { wordRu: "Цапля", rhyme: "Цапля стоит на одной ноге.", imageKey: "images/generated/set-1/24-heron.webp" },
  ч: { wordRu: "Чайка", rhyme: "Чайка летит над морем.", imageKey: "images/generated/set-1/25-seagull.webp" },
  ш: { wordRu: "Шмель", rhyme: "Шмель гудит над цветком.", imageKey: "images/generated/set-1/26-bumblebee.webp" },
  щ: { wordRu: "Щука", rhyme: "Щука прячется в камышах.", imageKey: "images/generated/set-1/27-pike.webp" },
  ъ: { wordRu: "Объехал", rhyme: "Объехал гору на коне.", imageKey: "images/generated/set-1/28-horse.webp" },
  ы: { wordRu: "Бык", rhyme: "Бык стоит на лугу.", imageKey: "images/generated/set-1/29-bull.webp" },
  ь: { wordRu: "Олень", rhyme: "Олень гуляет по лесу.", imageKey: "images/generated/set-1/30-deer.webp" },
  э: { wordRu: "Эхо", rhyme: "Эхо отвечает в горах.", imageKey: "images/generated/set-1/31-mountain.webp" },
  ю: { wordRu: "Юнга", rhyme: "Юнга мечтает о море.", imageKey: "images/generated/set-1/32-young-sailor-boy.webp" },
  я: { wordRu: "Ящерица", rhyme: "Ящерица греется на солнце.", imageKey: "images/generated/set-1/33-lizard.webp" },
};

const DEMO_LETTERS: Record<DemoVariant, Record<LetterId, DemoLetter>> = {
  primary: DEMO_LETTERS_PRIMARY,
  alternate: DEMO_LETTERS_ALTERNATE,
};

export function createDemoLetterContent(
  letterId: LetterId,
  variant: DemoVariant = "primary",
): LetterContent {
  const demo = DEMO_LETTERS[variant][letterId];
  return {
    letterId,
    alphabet: {
      imageKey: demo.imageKey,
      wordRu: demo.wordRu,
      letterAudioKey: `audio/letter-${letterId}.wav`,
    },
    rhyme: {
      text: demo.rhyme,
      audioKey: `audio/rhyme-${letterId}.wav`,
    },
    melody: {
      title: `Мелодия «${letterId.toUpperCase()}»`,
      audioKey: `audio/melody-${letterId}.wav`,
    },
  };
}

export function createDemoPack(variant: DemoVariant = "primary"): ContentPack {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    letters: LETTER_IDS.map((letterId) => createDemoLetterContent(letterId, variant)),
  };
}
