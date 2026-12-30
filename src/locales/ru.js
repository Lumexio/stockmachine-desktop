export default {
  "app": {
    "title": "STOCKMACHINE",
    "theme": {
      "dark": "Тёмная тема",
      "light": "Светлая тема"
    }
  },
  "navigation": {
    "products": "Товары",
    "categories": "Категории",
    "racks": "Стеллажи",
    "shelves": "Полки",
    "settings": "Настройки",
    "dashboard": "Панель",
    "history": "История"
  },
  "actions": {
    "create": "Создать",
    "edit": "Редактировать",
    "delete": "Удалить",
    "save": "Сохранить",
    "cancel": "Отмена",
    "close": "Закрыть",
    "confirm": "Подтвердить",
    "import": "Импорт",
    "export": "Экспорт товаров",
    "entry": "Приход",
    "withdrawal": "Расход",
    "data": "Данные",
    "discard": "Отменить"
  },
  "modals": {
    "deleteConfirm": "Вы хотите удалить эту запись?",
    "import": {
      "title": "Импорт данных",
      "selectFile": "Выбрать файл"
    }
  },
  "messages": {
    "success": {
      "created": "Запись успешно создана",
      "updated": "Запись успешно обновлена",
      "deleted": "Запись успешно удалена",
      "imported": "Данные успешно импортированы и обновлены",
      "exported": "Данные успешно экспортированы и обновлены"
    },
    "error": {
      "create": "Ошибка при создании записи",
      "update": "Ошибка при обновлении записи",
      "delete": "Ошибка при удалении записи",
      "import": "Ошибка при импорте",
      "export": "Ошибка при экспорте",
      "noLocation": "Нет локации",
      "permissionRequired": "Требуется разрешение",
      "cameraPermission": "Для сканирования требуется разрешение на использование камеры."
    },
    "confirm": {
      "discard": "Отменить изменения?"
    },
    "info": {
      "pointCamera": "Наведите камеру на штрихкод"
    }
  },
  "common": {
    "search": "Поиск",
    "actions": "Действия",
    "notes": "Заметки",
    "noData": "Нет данных",
    "quantity": "Количество",
    "optional": "Необязательно"
  },
  "tables": {
    "products": {
      "title": "Управление товарами",
      "create": "Создать товар",
      "edit": "Редактировать товар",
      "delete": "Удалить товар",
      "columns": {
        "name": "Название",
        "category_name": "Категория",
        "shelve_name": "Полка",
        "rack_name": "Стеллаж",
        "quantity": "Количество",
        "description": "Описание",
        "supplier_name": "Поставщик",
        "cost_price": "Себестоимость",
        "selling_price": "Цена продажи",
        "min_stock": "Мин. запас",
        "barcode": "Штрихкод"
      }
    },
    "categories": {
      "title": "Управление категориями",
      "create": "Создать категорию",
      "edit": "Редактировать категорию",
      "delete": "Удалить категорию",
      "columns": {
        "id": "ID",
        "name": "Название",
        "description": "Описание"
      }
    },
    "shelves": {
      "title": "Управление полками",
      "create": "Создать полку",
      "edit": "Редактировать полку",
      "delete": "Удалить полку",
      "columns": {
        "id": "ID",
        "name": "Название"
      }
    },
    "racks": {
      "title": "Управление стеллажами",
      "create": "Создать стеллаж",
      "edit": "Редактировать стеллаж",
      "delete": "Удалить стеллаж",
      "columns": {
        "id": "ID",
        "name": "Название",
        "shelve_name": "Полка"
      }
    },
    "history": {
      "title": "История операций",
      "columns": {
        "entity_type": "Тип сущности",
        "operation": "Операция",
        "quantity_before": "Кол-во до",
        "quantity_after": "Кол-во после",
        "notes": "Заметки",
        "created_at": "Дата/Время",
        "user": "Пользователь",
        "entity": "Сущность",
        "qty_change": "Изм. кол-ва"
      }
    },
    "suppliers": {
      "title": "Поставщики",
      "columns": {
        "name": "Название",
        "contact_name": "Имя контакта",
        "email": "Эл. почта",
        "phone": "Телефон"
      }
    }
  },
  "forms": {
    "label": {
      "import": {
        "title": "Импорт данных",
        "selectFile": "Выбрать файл"
      },
      "products": {
        "name": "Название",
        "quantity": "Количество",
        "description": "Описание",
        "category_name": "Категория",
        "shelve_name": "Полка",
        "rack_name": "Стеллаж",
        "supplier_name": "Поставщик",
        "cost_price": "Себестоимость",
        "selling_price": "Цена продажи",
        "min_stock": "Мин. запас",
        "status": "Статус",
        "barcode": "Штрихкод"
      },
      "categories": {
        "name": "Название",
        "description": "Описание"
      },
      "shelves": {
        "name": "Название",
        "description": "Описание"
      },
      "racks": {
        "name": "Название",
        "description": "Описание",
        "shelve_name": "Полка"
      },
      "suppliers": {
        "name": "Название",
        "contact_name": "Имя контакта",
        "email": "Эл. почта",
        "phone": "Телефон",
        "address": "Адрес"
      }
    },
    "placeholders": {
      "name": "Введите название",
      "description": "Введите описание",
      "quantity": "Введите количество",
      "price": "Введите цену",
      "category": "Выберите категорию",
      "shelve": "Выберите полку",
      "rack": "Выберите стеллаж",
      "notes": "Заметки",
      "barcode": "Отсканируйте или введите штрихкод"
    },
    "validation": {
      "required": "Это поле обязательно"
    }
  },
  "auth": {
    "login": "Войти",
    "register": "Зарегистрироваться",
    "logout": "Выйти",
    "email": "Электронная почта",
    "password": "Пароль",
    "name": "Полное имя",
    "role": "Роль",
    "orgName": "Название организации",
    "orgNameHint": "Оставьте пустым для регистрации как физическое лицо",
    "noAccount": "Нет аккаунта? Зарегистрироваться",
    "hasAccount": "Уже есть аккаунт? Войти",
    "invalidCredentials": "Неверный email или пароль",
    "continueOffline": "Продолжить оффлайн",
    "createAccount": "Создать аккаунт",
    "accountType": "Тип аккаунта",
    "individual": "Физическое лицо",
    "individualDesc": "Личное использование — один склад",
    "organization": "Организация",
    "orgDesc": "Многоуровневый склад для команд",
    "forgotPassword": "Забыли пароль?",
    "error": "Ошибка",
    "resetRequired": "В целях безопасности задайте новый пароль. Мы отправим код на вашу почту.",
    "reset": {
      "title": "Сброс пароля",
      "intro": "Введите email вашей учётной записи, и мы отправим код для сброса.",
      "sendCode": "Отправить код",
      "codeSent": "Если у этого email есть учётная запись, мы отправили на него код. Он действует 30 минут.",
      "code": "Код сброса",
      "newPassword": "Новый пароль",
      "confirmPassword": "Подтвердите новый пароль",
      "submit": "Сохранить новый пароль",
      "success": "Пароль обновлён. Теперь вы можете войти.",
      "mismatch": "Пароли не совпадают",
      "tooShort": "Используйте не менее 8 символов",
      "invalidCode": "Неверный или просроченный код",
      "resend": "Отправить новый код",
      "failed": "Что-то пошло не так. Попробуйте ещё раз."
    },
    "verify": {
      "title": "Подтвердите email",
      "body": "Мы отправили код подтверждения на",
      "code": "Код подтверждения",
      "submit": "Подтвердить",
      "resend": "Отправить новый код",
      "sent": "Новый код уже в пути. Проверьте почту.",
      "invalidCode": "Неверный или просроченный код",
      "resendFailed": "Не удалось отправить новый код. Подождите минуту и попробуйте снова.",
      "required": "Сначала подтвердите email с помощью кода, который мы вам отправили."
    },
    "changePassword": {
      "title": "Безопасность и пароль",
      "currentPassword": "Текущий пароль",
      "submit": "Обновить пароль",
      "success": "Пароль успешно обновлён",
      "wrongCurrent": "Текущий пароль неверен"
    }
  },
  "settings": {
    "title": "Настройки",
    "userProfile": "Профиль пользователя",
    "language": "Язык",
    "appearance": "Внешний вид",
    "account": "Аккаунт",
    "connectAccount": "Подключить аккаунт",
    "loginToSync": "Войдите, чтобы синхронизировать инвентарь между устройствами.",
    "registerOnWeb": "Зарегистрироваться на сайте",
    "colorSchemes": "Цветовые Схемы",
    "catalogSnapshot": "Снимок каталога",
    "snapshotDescription": "Резервное копирование",
    "snapshotWarning": "Внимание",
    "exportSnapshot": "Экспорт",
    "importSnapshot": "Импорт",
    "snapshotAdminOnly": "Только администратор",
    "googleConnected": "Google подключен",
    "googleNotConnected": "Google не подключен",
    "connectGoogleDrive": "Подключить Google Drive",
    "syncThisDevice": "Синхронизировать это устр.",
    "restoreGoogleDrive": "Восстановить из Drive",
    "snapshotInvalid": "Недействительный снимок",
    "googleSynced": "Синхронизировано",
    "snapshotConfirm": "Подтвердить?",
    "googleRestored": "Восстановлено",
    "snapshotExported": "Экспортировано",
    "snapshotTooLarge": "Слишком большой снимок",
    "snapshotImported": "Импортировано"
  },
  "welcome": {
    "title": "Добро пожаловать в STOCKMACHINE",
    "subtitle": "Подключите аккаунт для синхронизации инвентаря между устройствами или продолжите работу оффлайн.",
    "loginBtn": "Войти",
    "registerBtn": "Зарегистрироваться онлайн",
    "offlineBtn": "Продолжить оффлайн"
  },
  "sync": {
    "pending": "{n} ожидающих",
    "syncing": "Синхронизация…",
    "complete": "Синхронизация: {synced} успешно, {failed} неудачно",
    "failed": "Ошибки синхронизации",
    "online": "Онлайн",
    "offline": "Оффлайн"
  },
  "dashboard": {
    "title": "Панель управления",
    "totalProducts": "Всего товаров",
    "lowStock": "Мало на складе",
    "movementsToday": "Движений сегодня",
    "totalEntries": "Всего приходов (кол-во)",
    "totalWithdrawals": "Всего расходов (кол-во)",
    "topProducts": "Топ товаров",
    "stockMovements": "Движение товаров (30 дней)",
    "recentOperations": "История последних операций",
    "noData": "Нет данных",
    "lowStockAlert": "Предупреждение о низком запасе",
    "categoryStock": "Уровни запасов по категориям",
    "totalStock": "Общий запас",
    "totalValue": "Общая стоимость",
    "movements": "Движения"
  },
  "entityTypes": {
    "product": "Товар",
    "category": "Категория",
    "rack": "Стеллаж",
    "shelf": "Полка"
  },
  "history": {
    "filters": {
      "all": "Все",
      "entry": "Приход",
      "withdrawal": "Расход",
      "product": "Продукт",
      "category": "Категория",
      "rack": "Стеллаж",
      "shelf": "Полка"
    },
    "entity": "Сущность",
    "quantityBefore": "Кол-во до",
    "quantityAfter": "Кол-во после"
  },
  "importExport": {
    "importTitle": "Мастер импорта",
    "exportTitle": "Мастер экспорта",
    "export": "Экспорт",
    "stepEntity": "Выбор данных",
    "stepFile": "Загрузка файла",
    "stepMap": "Сопоставление столбцов",
    "chooseEntity": "Выберите, какие данные нужно импортировать.",
    "targetEntity": "Импортировать в",
    "snapshotHint": "Полная резервная копия — это JSON-файл, выгруженный из StockMachine. Сопоставлять столбцы не нужно.",
    "snapshotEntity": "Полная копия (JSON)",
    "selectFile": "Выбрать файл",
    "freePlanImport": "Тариф Free импортирует файлы Excel (.xlsx, .xls). Чтобы импортировать CSV и JSON, перейдите на Pro или Max.",
    "snapshotUploaded": "Копия загружена. Нажмите «Далее», чтобы проверить её.",
    "mapHint": "Сопоставьте каждый столбец файла с полем StockMachine.",
    "fileColumn": "Столбец файла",
    "dbField": "Поле StockMachine",
    "ignoreColumn": "Пропустить столбец",
    "snapshotValid": "Копия корректна. Импорт обновит данные каталога, не меняя остатки, себестоимость, поставщиков и историю.",
    "ready": "Готово к импорту: {count} строк в «{entity}».",
    "back": "Назад",
    "next": "Далее",
    "importBtn": "Импортировать",
    "invalidJson": "Это некорректный JSON-файл.",
    "unreadableFile": "Не удалось прочитать файл. Используйте файл Excel, CSV или JSON.",
    "emptyFile": "В файле нет строк для импорта.",
    "previewFailed": "Не удалось проверить копию.",
    "snapshotDone": "Копия импортирована.",
    "importDone": "Импортировано строк: {total} в «{entity}».",
    "importFailed": "Импорт не удался.",
    "exportIntro": "Excel выгружает товары (с остатками, ценами и штрихкодами), категории, полки, стеллажи и поставщиков выбранного склада в тех же столбцах, что использует импорт, — файл можно отредактировать и импортировать снова.",
    "freePlanExport": "Тариф Free экспортирует только в Excel. Перейдите на другой тариф, чтобы получить CSV и JSON.",
    "excelFormat": "Excel (.xlsx), отдельный лист на каждый тип",
    "jsonFormat": "JSON-копия (лучше всего для резервирования)",
    "exportBtn": "Экспортировать всё",
    "exportFailed": "Экспорт не удался.",
    "location": "Строки будут добавлены в: {location}",
    "chooseLocation": "Перед импортом выберите один склад (не «Все склады»).",
    "planLimit": "В файле {count} строк — больше, чем позволяет ваш тариф. Ничего не импортировано. Перейдите на другой тариф или импортируйте меньше строк.",
    "mapName": "Сопоставьте один столбец с полем «Название», чтобы продолжить.",
    "preview": "Первые строки в том виде, в каком они будут сохранены:",
    "willSkip": "Будут пропущены строки: {count}",
    "moreSkipped": "…и ещё {count}.",
    "nothingToImport": "Нет строк для импорта. Проверьте пропущенные строки ниже, исправьте файл и загрузите его снова.",
    "skippedRow": "Строка {row}: {reason}",
    "templateHint": "Не знаете, какие столбцы нужны? Скачайте шаблон, заполните его и загрузите сюда.",
    "downloadTemplate": "Скачать шаблон",
    "downloadSkipped": "Скачать пропущенные строки",
    "problemColumn": "Проблема",
    "wasSkipped": "Пропущено строк: {count}. Скачайте их, исправьте и импортируйте снова:",
    "sheet": "Лист",
    "csvFormat": "CSV (.csv), только товары",
    "problems": {
      "missingName": "название не заполнено",
      "notNumber": "{field}: не число ({value})",
      "negative": "{field}: значение не может быть отрицательным",
      "badEmail": "некорректный адрес эл. почты ({value})",
      "tooLong": "{field}: слишком длинное значение (не более {max} символов)",
      "exists": "«{name}» уже существует здесь",
      "duplicateInFile": "то же название, что и в строке {first}"
    },
    "fields": {
      "name": "Название",
      "quantity": "Количество",
      "description": "Описание",
      "category_name": "Название категории",
      "shelve_name": "Название полки",
      "contact_name": "Контактное лицо",
      "email": "Эл. почта",
      "phone": "Телефон",
      "rack_name": "Название стеллажа",
      "supplier_name": "Название поставщика",
      "barcode": "Штрихкод",
      "cost_price": "Себестоимость",
      "selling_price": "Цена продажи",
      "min_stock": "Минимальный остаток",
      "address": "Адрес"
    }
  },
  "billing": {
    "manage": "Управление подпиской",
    "portalFailed": "Не удалось открыть страницу подписки. Попробуйте ещё раз чуть позже."
  },
  "team": {
    "actions": "Действия",
    "makeAdmin": "Сделать администратором",
    "makeMember": "Сделать участником",
    "remove": "Удалить",
    "removeConfirm": "Удалить {name} из организации? Учётная запись сохранится, но доступ к данным организации будет закрыт.",
    "changeFailed": "Не удалось сохранить изменение. Обновите страницу и попробуйте снова."
  },
  "support": {
    "badge": "Supporter",
    "buyCoffee": "Угостить разработчика кофе"
  },
  "scanner": {
    "notFound": "Нет товара со штрихкодом {code}",
    "inStock": "На складе: {count} · штрихкод {code}",
    "createHint": "Создать товар с этим штрихкодом?",
    "create": "Создать товар"
  }
};
