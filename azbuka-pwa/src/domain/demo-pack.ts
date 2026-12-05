import type { ContentPack, LetterContent } from "./content";
import { LETTER_IDS, type LetterId } from "./letters";

export type DemoVariant = "primary" | "alternate";

type DemoLetter = {
  wordRu: string;
  rhyme: string;
};

const DEMO_LETTERS_PRIMARY: Record<LetterId, DemoLetter> = {
  а: { wordRu: "Арбуз", rhyme: "Арбуз сладкий, как мед." },
  б: { wordRu: "Банан", rhyme: "Банан желтый и большой." },
  в: { wordRu: "Виноград", rhyme: "Виноград растет на ветке." },
  г: { wordRu: "Гриб", rhyme: "Гриб стоит под елкой." },
  д: { wordRu: "Дом", rhyme: "Дом стоит у реки." },
  е: { wordRu: "Ель", rhyme: "Ель зеленая в лесу." },
  ё: { wordRu: "Ёж", rhyme: "Ёж несет грибок домой." },
  ж: { wordRu: "Жук", rhyme: "Жук летит над лугом." },
  з: { wordRu: "Зебра", rhyme: "Зебра скачет по дорожке." },
  и: { wordRu: "Ирис", rhyme: "Ирис нежный и красивый." },
  й: { wordRu: "Йогурт", rhyme: "Йогурт вкусный и полезный." },
  к: { wordRu: "Кот", rhyme: "Кот мурлычет у окна." },
  л: { wordRu: "Лиса", rhyme: "Лиса бежит по лесу." },
  м: { wordRu: "Медведь", rhyme: "Медведь любит малину." },
  н: { wordRu: "Нос", rhyme: "Нос дышит и чихает." },
  о: { wordRu: "Окно", rhyme: "Окно светится от солнца." },
  п: { wordRu: "Пингвин", rhyme: "Пингвин живет во льдах." },
  р: { wordRu: "Рыба", rhyme: "Рыба плавает в воде." },
  с: { wordRu: "Сова", rhyme: "Сова сидит на дубе." },
  т: { wordRu: "Тигр", rhyme: "Тигр рычит в зоопарке." },
  у: { wordRu: "Утка", rhyme: "Утка плавает в пруду." },
  ф: { wordRu: "Филин", rhyme: "Филин ухает ночью." },
  х: { wordRu: "Хлеб", rhyme: "Хлеб румяный на столе." },
  ц: { wordRu: "Цыплёнок", rhyme: "Цыплёнок пискнул в гнезде." },
  ч: { wordRu: "Черепаха", rhyme: "Черепаха медленно идет." },
  ш: { wordRu: "Шапка", rhyme: "Шапка греет в холода." },
  щ: { wordRu: "Щенок", rhyme: "Щенок весело виляет хвостом." },
  ъ: { wordRu: "Съел", rhyme: "Съел пирог и выпил чай." },
  ы: { wordRu: "Сыр", rhyme: "Сыр лежит на тарелке." },
  ь: { wordRu: "Моль", rhyme: "Моль летает у окна." },
  э: { wordRu: "Эскимо", rhyme: "Эскимо холодное и сладкое." },
  ю: { wordRu: "Юла", rhyme: "Юла кружится и поет." },
  я: { wordRu: "Яблоко", rhyme: "Яблоко растет в саду." },
};

const DEMO_LETTERS_ALTERNATE: Record<LetterId, DemoLetter> = {
  а: { wordRu: "Ананас", rhyme: "Ананас растет на юге." },
  б: { wordRu: "Белка", rhyme: "Белка прячет свой орех." },
  в: { wordRu: "Волк", rhyme: "Волк гуляет по лесу." },
  г: { wordRu: "Гусь", rhyme: "Гусь гогочет у пруда." },
  д: { wordRu: "Дятел", rhyme: "Дятел стучит по стволу." },
  е: { wordRu: "Енот", rhyme: "Енот любит чистоту." },
  ё: { wordRu: "Ёлка", rhyme: "Ёлка выросла в лесу." },
  ж: { wordRu: "Жираф", rhyme: "Жираф тянется к листве." },
  з: { wordRu: "Заяц", rhyme: "Заяц скачет по траве." },
  и: { wordRu: "Индюк", rhyme: "Индюк важно ходит по двору." },
  й: { wordRu: "Йод", rhyme: "Йод стоит в аптечке." },
  к: { wordRu: "Крот", rhyme: "Крот роет под землей." },
  л: { wordRu: "Лось", rhyme: "Лось вышел на опушку." },
  м: { wordRu: "Мышь", rhyme: "Мышь грызет зерно." },
  н: { wordRu: "Носорог", rhyme: "Носорог живет в саванне." },
  о: { wordRu: "Орел", rhyme: "Орел парит в небе." },
  п: { wordRu: "Пчела", rhyme: "Пчела собирает мед." },
  р: { wordRu: "Рак", rhyme: "Рак пятится назад." },
  с: { wordRu: "Слон", rhyme: "Слон пьет воду хоботом." },
  т: { wordRu: "Тюлень", rhyme: "Тюлень лежит на льду." },
  у: { wordRu: "Улитка", rhyme: "Улитка носит свой дом." },
  ф: { wordRu: "Фазан", rhyme: "Фазан распустил хвост." },
  х: { wordRu: "Хомяк", rhyme: "Хомяк прячет зерна в щеки." },
  ц: { wordRu: "Цапля", rhyme: "Цапля стоит на одной ноге." },
  ч: { wordRu: "Чайка", rhyme: "Чайка летит над морем." },
  ш: { wordRu: "Шмель", rhyme: "Шмель гудит над цветком." },
  щ: { wordRu: "Щука", rhyme: "Щука прячется в камышах." },
  ъ: { wordRu: "Объехал", rhyme: "Объехал гору на коне." },
  ы: { wordRu: "Бык", rhyme: "Бык стоит на лугу." },
  ь: { wordRu: "Олень", rhyme: "Олень гуляет по лесу." },
  э: { wordRu: "Эхо", rhyme: "Эхо отвечает в горах." },
  ю: { wordRu: "Юнга", rhyme: "Юнга мечтает о море." },
  я: { wordRu: "Ящерица", rhyme: "Ящерица греется на солнце." },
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
      imageKey: `images/${letterId}.svg`,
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
