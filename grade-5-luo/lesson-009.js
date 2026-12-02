"use strict";
mountPractice({
  "max": 10,
  "points": [
    [
      "t8-1",
      "t8-2",
      "t8-3",
      "t8-4"
    ],
    [
      "t8-5",
      "t8-6",
      "t8-7",
      "t8-8"
    ],
    [
      "t9-1"
    ],
    [
      "t9-2"
    ],
    [
      "t10-1"
    ],
    [
      "t10-2"
    ],
    [
      "ai-1"
    ],
    [
      "ai-2"
    ]
  ],
  "variants": {
    "A": [
      [
        "a-1",
        "a-2"
      ],
      [
        "a-3",
        "a-4"
      ]
    ],
    "B": [
      [
        "b-1",
        "b-2",
        "b-3",
        "b-4"
      ],
      [
        "b-5"
      ]
    ],
    "C": [
      [
        "c-1"
      ],
      [
        "c-2"
      ]
    ]
  },
  "sections": [
    {
      "title": "Разминка по прошлому уроку",
      "badge": "Без баллов",
      "scored": false,
      "tasks": [
        {
          "title": "1. Назови, сколько цифр в числе 2046.",
          "fields": [
            {
              "label": "Цифр в 2046",
              "answer": 4,
              "mode": "number",
              "id": "s0-0-0"
            }
          ],
          "body": ""
        },
        {
          "title": "2. Округли 47 до десятков.",
          "fields": [
            {
              "label": "47 до десятков",
              "answer": 50,
              "mode": "number",
              "id": "s0-1-0"
            }
          ],
          "body": ""
        },
        {
          "title": "3. Скажи, чётное ли число 86.",
          "fields": [
            {
              "label": "Чётность 86",
              "answer": "1",
              "options": [
                "Чётное",
                "Нечётное"
              ],
              "id": "s0-2-0"
            }
          ],
          "body": ""
        }
      ]
    },
    {
      "title": "Тренировка вместе",
      "badge": "Без баллов",
      "scored": false,
      "tasks": [
        {
          "title": "Разбираем пример",
          "fields": [],
          "body": "8 205: в классе тысяч — 8; в классе единиц — 205. В десятках стоит 0.",
          "model": [
            "Тысячи: 8",
            "Сотни: 2",
            "Десятки: 0",
            "Единицы: 5"
          ]
        },
        {
          "title": "4. Разложи по разрядам",
          "fields": [
            {
              "label": "3409: тысячи",
              "answer": 3,
              "mode": "number",
              "id": "s1-1-0"
            },
            {
              "label": "3409: сотни",
              "answer": 4,
              "mode": "number",
              "id": "s1-1-1"
            },
            {
              "label": "3409: десятки",
              "answer": 0,
              "mode": "number",
              "id": "s1-1-2"
            },
            {
              "label": "3409: единицы",
              "answer": 9,
              "mode": "number",
              "id": "s1-1-3"
            },
            {
              "label": "1082: тысячи",
              "answer": 1,
              "mode": "number",
              "id": "s1-1-4"
            },
            {
              "label": "1082: сотни",
              "answer": 0,
              "mode": "number",
              "id": "s1-1-5"
            },
            {
              "label": "1082: десятки",
              "answer": 8,
              "mode": "number",
              "id": "s1-1-6"
            },
            {
              "label": "1082: единицы",
              "answer": 2,
              "mode": "number",
              "id": "s1-1-7"
            }
          ],
          "body": ""
        },
        {
          "title": "5. Найди цифру",
          "fields": [
            {
              "label": "Цифра сотен в 3614",
              "answer": 6,
              "mode": "number",
              "id": "s1-2-0"
            },
            {
              "label": "Цифра десятков в 2705",
              "answer": 0,
              "mode": "number",
              "id": "s1-2-1"
            }
          ],
          "body": ""
        },
        {
          "title": "6. Назови класс",
          "fields": [
            {
              "label": "Класс разряда сотен",
              "answer": "1",
              "options": [
                "Класс единиц",
                "Класс тысяч"
              ],
              "id": "s1-3-0"
            },
            {
              "label": "Класс разряда единиц тысяч",
              "answer": "2",
              "options": [
                "Класс единиц",
                "Класс тысяч"
              ],
              "id": "s1-3-1"
            }
          ],
          "body": ""
        },
        {
          "title": "7. Прочитай по классам",
          "fields": [
            {
              "label": "4 305: класс тысяч",
              "answer": 4,
              "mode": "number",
              "id": "s1-4-0"
            },
            {
              "label": "4 305: класс единиц",
              "answer": 305,
              "mode": "number",
              "id": "s1-4-1"
            },
            {
              "label": "7 018: класс тысяч",
              "answer": 7,
              "mode": "number",
              "id": "s1-4-2"
            },
            {
              "label": "7 018: класс единиц",
              "answer": 18,
              "mode": "number",
              "id": "s1-4-3"
            }
          ],
          "body": ""
        }
      ]
    },
    {
      "title": "Самостоятельная работа",
      "badge": "6 баллов",
      "scored": true,
      "tasks": [
        {
          "title": "8. Заполни разрядные клетки",
          "fields": [
            {
              "label": "2906: тысячи",
              "answer": 2,
              "mode": "number",
              "id": "t8-1",
              "points": true
            },
            {
              "label": "2906: сотни",
              "answer": 9,
              "mode": "number",
              "id": "t8-2",
              "points": true
            },
            {
              "label": "2906: десятки",
              "answer": 0,
              "mode": "number",
              "id": "t8-3",
              "points": true
            },
            {
              "label": "2906: единицы",
              "answer": 6,
              "mode": "number",
              "id": "t8-4",
              "points": true
            },
            {
              "label": "6040: тысячи",
              "answer": 6,
              "mode": "number",
              "id": "t8-5",
              "points": true
            },
            {
              "label": "6040: сотни",
              "answer": 0,
              "mode": "number",
              "id": "t8-6",
              "points": true
            },
            {
              "label": "6040: десятки",
              "answer": 4,
              "mode": "number",
              "id": "t8-7",
              "points": true
            },
            {
              "label": "6040: единицы",
              "answer": 0,
              "mode": "number",
              "id": "t8-8",
              "points": true
            }
          ],
          "body": ""
        },
        {
          "title": "9. Найди цифры по разрядам",
          "fields": [
            {
              "label": "Цифра сотен в 7621",
              "answer": 6,
              "mode": "number",
              "id": "t9-1",
              "points": true
            },
            {
              "label": "Цифра десятков в 9803",
              "answer": 0,
              "mode": "number",
              "id": "t9-2",
              "points": true
            }
          ],
          "body": ""
        },
        {
          "title": "10. Складская этикетка",
          "fields": [
            {
              "label": "Цифра в классе тысяч",
              "answer": 4,
              "mode": "number",
              "id": "t10-1",
              "points": true
            },
            {
              "label": "Десятков в классе единиц",
              "answer": 1,
              "mode": "number",
              "id": "t10-2",
              "points": true
            }
          ],
          "body": "Номер на этикетке: 4 017."
        }
      ]
    },
    {
      "title": "Карточки A, B, C",
      "badge": "2 балла",
      "scored": true,
      "variants": [
        {
          "id": "A",
          "name": "● A · С опорой",
          "task": {
            "title": "A. Разложи по разрядам",
            "fields": [
              {
                "label": "2640: тысячи",
                "answer": 2,
                "mode": "number",
                "id": "a-1",
                "points": true
              },
              {
                "label": "2640: сотни",
                "answer": 6,
                "mode": "number",
                "id": "a-2",
                "points": true
              },
              {
                "label": "2640: десятки",
                "answer": 4,
                "mode": "number",
                "id": "a-3",
                "points": true
              },
              {
                "label": "2640: единицы",
                "answer": 0,
                "mode": "number",
                "id": "a-4",
                "points": true
              }
            ],
            "body": "Образец: 2315 — 2 тысячи, 3 сотни, 1 десяток, 5 единиц."
          }
        },
        {
          "id": "B",
          "name": "◆ B · Самостоятельно",
          "task": {
            "title": "B. Разрядные клетки",
            "fields": [
              {
                "label": "7023: тысячи",
                "answer": 7,
                "mode": "number",
                "id": "b-1",
                "points": true
              },
              {
                "label": "7023: сотни",
                "answer": 0,
                "mode": "number",
                "id": "b-2",
                "points": true
              },
              {
                "label": "7023: десятки",
                "answer": 2,
                "mode": "number",
                "id": "b-3",
                "points": true
              },
              {
                "label": "7023: единицы",
                "answer": 3,
                "mode": "number",
                "id": "b-4",
                "points": true
              },
              {
                "label": "Какая из цифр показывает сотни?",
                "answer": 0,
                "mode": "number",
                "id": "b-5",
                "points": true
              }
            ],
            "body": ""
          }
        },
        {
          "id": "C",
          "name": "■ C · С объяснением",
          "task": {
            "title": "C. Где стоит цифра 3?",
            "fields": [
              {
                "label": "Разряд цифры 3 в 3064",
                "answer": "4",
                "options": [
                  "Единицы",
                  "Десятки",
                  "Сотни",
                  "Тысячи"
                ],
                "id": "c-1",
                "points": true
              },
              {
                "label": "Разряд цифры 3 в 360",
                "answer": "3",
                "options": [
                  "Единицы",
                  "Десятки",
                  "Сотни",
                  "Тысячи"
                ],
                "id": "c-2",
                "points": true
              }
            ],
            "body": "Найди место цифры 3, считая разряды справа налево."
          }
        }
      ]
    },
    {
      "title": "Проверяю ИИ",
      "badge": "2 балла",
      "scored": true,
      "tasks": [
        {
          "title": "Исправь ошибку",
          "fields": [
            {
              "label": "Разряд цифры 8 в 7081",
              "answer": "2",
              "options": [
                "Единицы",
                "Десятки",
                "Сотни",
                "Тысячи"
              ],
              "id": "ai-1",
              "points": true
            },
            {
              "label": "Почему это не сотни?",
              "answer": "1",
              "options": [
                "Справа от 8 одна цифра: она обозначает единицы.",
                "8 — первая цифра числа.",
                "Сотни всегда записаны справа."
              ],
              "id": "ai-2",
              "points": true
            }
          ],
          "body": "Вымышленный ответ: «В числе 7081 цифра 8 находится в разряде сотен»."
        }
      ]
    },
    {
      "title": "В запасе и на выход",
      "badge": "Без баллов",
      "scored": false,
      "tasks": [
        {
          "title": "11. Запас: прочитай таблицу",
          "fields": [
            {
              "label": "5 тыс., 0 сот., 0 дес. и 4 ед.",
              "answer": 5004,
              "mode": "number",
              "id": "s5-0-0"
            },
            {
              "label": "9 006: класс тысяч",
              "answer": 9,
              "mode": "number",
              "id": "s5-0-1"
            },
            {
              "label": "9 006: класс единиц",
              "answer": 6,
              "mode": "number",
              "id": "s5-0-2"
            }
          ],
          "body": ""
        },
        {
          "title": "Билет на выход",
          "fields": [
            {
              "label": "Цифра десятков в 5407",
              "answer": 0,
              "mode": "number",
              "id": "s5-1-0"
            },
            {
              "label": "Класс разряда сотен",
              "answer": "1",
              "options": [
                "Класс единиц",
                "Класс тысяч"
              ],
              "id": "s5-1-1"
            }
          ],
          "body": ""
        },
        {
          "title": "Самооценка",
          "fields": [
            {
              "label": "Как получилось?",
              "options": [
                "Самостоятельно",
                "С помощью",
                "Пока тренируюсь"
              ],
              "id": "s5-2-0"
            }
          ],
          "body": ""
        }
      ]
    }
  ]
});
