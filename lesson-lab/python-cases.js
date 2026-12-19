globalThis.PY_LESSON_CASES={
 "assign": {
  "name": "Присваивание и изменение значения",
  "code": "x = 4\nx = x * 3\nprint(x)",
  "frames": [
   {
    "line": 1,
    "variables": {
     "x": {
      "type": "int",
      "value": "4"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 2,
    "variables": {
     "x": {
      "type": "int",
      "value": "12"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 3,
    "variables": {
     "x": {
      "type": "int",
      "value": "12"
     }
    },
    "output": "12\n",
    "error": ""
   }
  ],
  "expected": "12\n",
  "error": ""
 },
 "escapes": {
  "name": "Перенос строки и кавычки",
  "code": "name = \"Мир\"\nmessage = \"Привет, \" + name + \"!\\n\\\"Урок\\\"\"\nprint(message)",
  "frames": [
   {
    "line": 1,
    "variables": {
     "name": {
      "type": "str",
      "value": "'Мир'"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 2,
    "variables": {
     "name": {
      "type": "str",
      "value": "'Мир'"
     },
     "message": {
      "type": "str",
      "value": "'Привет, Мир!\\n\"Урок\"'"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 3,
    "variables": {
     "name": {
      "type": "str",
      "value": "'Мир'"
     },
     "message": {
      "type": "str",
      "value": "'Привет, Мир!\\n\"Урок\"'"
     }
    },
    "output": "Привет, Мир!\n\"Урок\"\n",
    "error": ""
   }
  ],
  "expected": "Привет, Мир!\n\"Урок\"\n",
  "error": ""
 },
 "bug": {
  "name": "Отладка: имя переменной",
  "code": "total = 5 + 8\nprint(totla)",
  "frames": [
   {
    "line": 1,
    "variables": {
     "total": {
      "type": "int",
      "value": "13"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 2,
    "variables": {
     "total": {
      "type": "int",
      "value": "13"
     }
    },
    "output": "",
    "error": "NameError: name 'totla' is not defined"
   }
  ],
  "expected": "",
  "error": "NameError"
 },
 "fixed": {
  "name": "Отладка: имя исправлено",
  "code": "total = 5 + 8\nprint(total)",
  "frames": [
   {
    "line": 1,
    "variables": {
     "total": {
      "type": "int",
      "value": "13"
     }
    },
    "output": "",
    "error": ""
   },
   {
    "line": 2,
    "variables": {
     "total": {
      "type": "int",
      "value": "13"
     }
    },
    "output": "13\n",
    "error": ""
   }
  ],
  "expected": "13\n",
  "error": ""
 }
};
