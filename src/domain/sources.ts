export type SourceEntry = {
  label: string;
  url: string;
};

export type SourcesBlock = {
  heading: string;
  items: readonly SourceEntry[];
};

export const SOURCES_RIGHTS_NOTE =
  "Названия и функциональные описания - общепринятые факты методики, формулировки в приложении оригинальные. Дословно тексты пособий не копируются.";

export const ARTICULATION_SOURCES: readonly SourcesBlock[] = [
  {
    heading: "Артикуляция звуков",
    items: [
      {
        label: "Роспопа Е. В., «Картотека. Артикуляционные уклады звуков речи» (nsportal.ru, 2020)",
        url: "https://nsportal.ru/detskiy-sad/logopediya/2020/12/06/artikulyatsionnye-uklady-zvukov-rechi",
      },
      {
        label: "Щекотько Н. А., «Артикуляционный уклад в норме» (nsportal.ru, 2015)",
        url: "https://nsportal.ru/detskiy-sad/logopediya/2015/01/19/artikulyatsionnyy-uklad-v-norme",
      },
      {
        label: "«Характеристика звуков и положение органов речи при их произношении» (Дефектология Проф, 2020)",
        url: "https://www.defectologiya.pro/zhurnal/xarakteristika_zvukov_i_pravilnoe_polozhenie_organov_rechi_pri_ix_proiznoshenii/",
      },
      {
        label: "Авдиенко Е. И., «Схема правильной артикуляции звуков» (nsportal.ru, 2024)",
        url: "https://nsportal.ru/detskiy-sad/logopediya/2024/06/26/shema-pravilnoy-artikulyatsii-zvukov-i-ih-harakteristia",
      },
      {
        label: "«Нормы артикуляции. Правильное произношение звуков» (logopedistskype.com, 2020)",
        url: "https://logopedistskype.com/logopedi-defektologi/logoped/stati/normy-artikulyacii-pravilnoe-proiznoshenie-zvukov/",
      },
    ],
  },
  {
    heading: "Артикуляционная гимнастика",
    items: [
      {
        label: "Мустафина Л. А., «Основной комплекс артикуляционной гимнастики» (nsportal.ru, 2021)",
        url: "https://nsportal.ru/detskiy-sad/logopediya/2021/04/21/osnovnoy-kompleks-artikulyatsionnoy-gimnastiki",
      },
      {
        label: "Махмудова Г. А., «Комплекс артикуляционной гимнастики» (prodlenka.org, 2015)",
        url: "https://www.prodlenka.org/metodicheskie-razrabotki/147516-kompleks-artikuljacionnoj-gimnastiki",
      },
      {
        label: "«Артикуляционная гимнастика» (school80.spb.ru, PDF)",
        url: "https://school80.spb.ru/ru/study/helper/logopedist/articulation_gymnastics.pdf",
      },
      {
        label: "Епешкина В., «Все артикуляционные упражнения» (logopedy.ru)",
        url: "https://logopedy.ru/portal/logopeduseful/286-art-upragneniya.html",
      },
      {
        label: "«Картотека артикуляционной гимнастики» (doo5.ru, PDF)",
        url: "https://www.doo5.ru/images/method-files/kartoteka_art_gimnastiki.pdf",
      },
    ],
  },
];

export const MEDIA_SOURCES_NOTE =
  "Звуки букв в приложении: встроенные записи проекта (audio/letter-*.wav). Картинки для букв создаются для проекта и проходят проверку качества; источники и лицензии конкретных иллюстраций фиксируются в процессе подготовки ассетов.";

export const WARMUP_SOURCES_NOTE =
  "Тексты упражнений в приложении написаны оригинально на основе стандартной методики артикуляционной гимнастики (см. источники выше).";