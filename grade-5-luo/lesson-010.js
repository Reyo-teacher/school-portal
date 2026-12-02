"use strict";
mountPractice({
  "max": 10,
  "points": [
    [
      "t8-1"
    ],
    [
      "t8-2"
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
        "a-1"
      ],
      [
        "a-2"
      ]
    ],
    "B": [
      [
        "b-1"
      ],
      [
        "b-2"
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
          "title": "1. Назови цифру сотен в 6305.",
          "fields": [
            {
              "label": "Цифра сотен 6305",
              "answer": 3,
              "mode": "number",
              "id": "s0-0-0"
            }
          ],
          "body": ""
        },
        {
          "title": "2. Какая цифра в десятках числа 6402?",
          "fields": [
            {
              "label": "Цифра десятков 6402",
              "answer": 0,
              "mode": "number",
              "id": "s0-1-0"
            }
          ],
          "body": ""
        },
        {
          "title": "3. Прочитай число 4306.",
          "fields": [
            {
              "label": "4306 словами",
              "answer": "четыре тысячи триста шесть",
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
          "body": "4 073 = 4 000 + 70 + 3. Сотен нет, поэтому слагаемое 0 не пишем.",
          "model": [
            "4 000",
            "+ 70",
            "+ 3",
            "=",
            "4 073"
          ]
        },
        {
          "title": "4. Разложи на слагаемые",
          "fields": [
            {
              "label": "325: запиши сумму",
              "answer": "300 + 20 + 5",
              "mode": "placeSum",
              "number": 325,
              "id": "s1-1-0"
            },
            {
              "label": "2409: запиши сумму",
              "answer": "2000 + 400 + 9",
              "mode": "placeSum",
              "number": 2409,
              "id": "s1-1-1"
            }
          ],
          "body": ""
        },
        {
          "title": "5. Собери число",
          "fields": [
            {
              "label": "900 + 7",
              "answer": 907,
              "mode": "number",
              "id": "s1-2-0"
            },
            {
              "label": "5000 + 40",
              "answer": 5040,
              "mode": "number",
              "id": "s1-2-1"
            }
          ],
          "body": ""
        },
        {
          "title": "6. Проверь нули",
          "fields": [
            {
              "label": "В каком разряде 0 в числе 604?",
              "answer": "2",
              "options": [
                "Единицы",
                "Десятки",
                "Сотни",
                "Тысячи"
              ],
              "id": "s1-3-0"
            },
            {
              "label": "В каком разряде 0 в числе 3082?",
              "answer": "3",
              "options": [
                "Единицы",
                "Десятки",
                "Сотни",
                "Тысячи"
              ],
              "id": "s1-3-1"
            }
          ],
          "body": ""
        },
        {
          "title": "7. Допиши слагаемое",
          "fields": [
            {
              "label": "437 = 400 + __ + 7",
              "answer": 30,
              "mode": "number",
              "id": "s1-4-0"
            },
            {
              "label": "8502 = 8000 + 500 + __",
              "answer": 2,
              "mode": "number",
              "id": "s1-4-1"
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
          "title": "8. Запиши сумму слагаемых",
          "fields": [
            {
              "label": "2306: сумма разрядных слагаемых",
              "answer": "2000 + 300 + 6",
              "mode": "placeSum",
              "number": 2306,
              "id": "t8-1",
              "points": true
            },
            {
              "label": "7058: сумма разрядных слагаемых",
              "answer": "7000 + 50 + 8",
              "mode": "placeSum",
              "number": 7058,
              "id": "t8-2",
              "points": true
            }
          ],
          "body": ""
        },
        {
          "title": "9. Собери по слагаемым",
          "fields": [
            {
              "label": "4000 + 60 + 1",
              "answer": 4061,
              "mode": "number",
              "id": "t9-1",
              "points": true
            },
            {
              "label": "9000 + 5",
              "answer": 9005,
              "mode": "number",
              "id": "t9-2",
              "points": true
            }
          ],
          "body": ""
        },
        {
          "title": "10. Показание счётчика",
          "fields": [
            {
              "label": "Запиши сумму для 5 306",
              "answer": "5000 + 300 + 6",
              "mode": "placeSum",
              "number": 5306,
              "id": "t10-1",
              "points": true
            },
            {
              "label": "В каком разряде ноль?",
              "answer": "2",
              "options": [
                "Единицы",
                "Десятки",
                "Сотни",
                "Тысячи"
              ],
              "id": "t10-2",
              "points": true
            }
          ],
          "body": "Счётчик воды показал 5 306 литров."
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
            "title": "A. Дополни разложение",
            "fields": [
              {
                "label": "452 = 400 + __ + __ · пропуск 1",
                "answer": 50,
                "mode": "number",
                "id": "a-1",
                "points": true
              },
              {
                "label": "452 = 400 + __ + __ · пропуск 2",
                "answer": 2,
                "mode": "number",
                "id": "a-2",
                "points": true
              }
            ],
            "body": "Образец: 326 = 300 + 20 + 6."
          }
        },
        {
          "id": "B",
          "name": "◆ B · Самостоятельно",
          "task": {
            "title": "B. Разложи и собери",
            "fields": [
              {
                "label": "9047: запиши сумму",
                "answer": "9000 + 40 + 7",
                "mode": "placeSum",
                "number": 9047,
                "id": "b-1",
                "points": true
              },
              {
                "label": "3000 + 200 + 3",
                "answer": 3203,
                "mode": "number",
                "id": "b-2",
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
            "title": "C. Придумай своё число",
            "fields": [
              {
                "label": "Число со слагаемым 70 и без сотен",
                "answer": 4072,
                "mode": "placePattern",
                "tens": 7,
                "hundreds": 0,
                "id": "c-1",
                "points": true
              },
              {
                "label": "Разложи своё число на слагаемые",
                "answer": "4000 + 70 + 2",
                "mode": "placeSum",
                "number": 4072,
                "ref": "c-1",
                "patternFrom": true,
                "id": "c-2",
                "points": true
              }
            ],
            "body": "Можно взять двузначное или четырёхзначное число. В разряде десятков должно быть 7, а сотен быть не должно."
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
              "label": "Запиши верную сумму для 6 405",
              "answer": "6000 + 400 + 5",
              "mode": "placeSum",
              "number": 6405,
              "id": "ai-1",
              "points": true
            },
            {
              "label": "Почему слагаемое 400?",
              "answer": "3",
              "options": [
                "Цифра 4 обозначает десятки.",
                "Цифра 4 обозначает единицы.",
                "Цифра 4 стоит в сотнях и означает 400."
              ],
              "id": "ai-2",
              "points": true
            }
          ],
          "body": "Вымышленный ответ: «Число 6 405 равно 6 000 + 40 + 5»."
        }
      ]
    },
    {
      "title": "В запасе и на выход",
      "badge": "Без баллов",
      "scored": false,
      "tasks": [
        {
          "title": "11. Запас: связь числа и разряда",
          "fields": [
            {
              "label": "6000 + 900 + 70 + 5",
              "answer": 6975,
              "mode": "number",
              "id": "s5-0-0"
            },
            {
              "label": "Какое слагаемое обозначает цифра 9 в этом числе?",
              "answer": 900,
              "mode": "number",
              "id": "s5-0-1"
            }
          ],
          "body": ""
        },
        {
          "title": "Билет на выход",
          "fields": [
            {
              "label": "2051: запиши сумму",
              "answer": "2000 + 50 + 1",
              "mode": "placeSum",
              "number": 2051,
              "id": "s5-1-0"
            },
            {
              "label": "Чему равно 700 + 6?",
              "answer": "2",
              "options": [
                "76",
                "706"
              ],
              "id": "s5-1-1"
            },
            {
              "label": "Почему?",
              "answer": "1",
              "options": [
                "700 — это 7 сотен, десятков нет.",
                "700 — это 7 десятков."
              ],
              "id": "s5-1-2"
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
