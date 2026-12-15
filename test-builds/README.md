# Тестовые сборки КАГ и ЧКВ

Здесь сохраняются сборки, отданные на тест. Это не релизы и не файлы для клинической работы. Для работы используйте [последний стабильный релиз](https://github.com/djdzde/kag-protocol/releases/latest).

Откройте нужную сборку по ссылке **HTML** и скачайте её, затем откройте локально в Chromium. В архивных копиях отключены сетевые запросы, в том числе счётчик и проверка обновлений. Медицинский код и встроенный журнал не правились. История релизов в корне не меняется.

Для следующих сборок: добавить сюда HTML и заметку с тремя разделами: что изменилось, что проверено и что ещё предстоит. Не публиковать реальные протоколы, данные пациентов, ключи или тестовые обращения к рабочей таблице.

## Ранние тестовые пакеты

| Файл | Тема | |
|---|---|---|
| `KAG_v4.15_test_package.html` | Ранний тестовый пакет 4.15 | [HTML](01-early/KAG_v4.15_test_package.html) · [Заметка](01-early/KAG_v4.15_test_package.md) |
| `KAG_v4.16_test_package.html` | Ранний тестовый пакет 4.16 | [HTML](01-early/KAG_v4.16_test_package.html) · [Заметка](01-early/KAG_v4.16_test_package.md) |

## Подсказки, режимы, ветви и статистика 4.31

| Файл | Тема | |
|---|---|---|
| `KAG_v4.31_bif_guide_test.html` | Подсказка в карточке обычной бифуркации | [HTML](02-tours-and-modes/KAG_v4.31_bif_guide_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_bif_guide_test.md) |
| `KAG_v4.31_branches_imaging_test.html` | Дополнительные ветви и активация ЧКВ из ВСУЗИ/ОКТ | [HTML](02-tours-and-modes/KAG_v4.31_branches_imaging_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_branches_imaging_test.md) |
| `KAG_v4.31_guide_test.html` | Уточнения подсказок для начала работы | [HTML](02-tours-and-modes/KAG_v4.31_guide_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_guide_test.md) |
| `KAG_v4.31_help_stats_test.html` | Подсказки и пробное формирование статистики | [HTML](02-tours-and-modes/KAG_v4.31_help_stats_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_help_stats_test.md) |
| `KAG_v4.31_mode_stats_test.html` | Отправка статистики по кнопке копирования и режиму | [HTML](02-tours-and-modes/KAG_v4.31_mode_stats_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_mode_stats_test.md) |
| `KAG_v4.31_mode_test.html` | Меню трёх форматов протокола | [HTML](02-tours-and-modes/KAG_v4.31_mode_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_mode_test.md) |
| `KAG_v4.31_test.html` | Базовые мини-туры для первого запуска | [HTML](02-tours-and-modes/KAG_v4.31_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_test.md) |
| `KAG_v4.31_tour_pulse_test.html` | Мигание и возврат подсказок | [HTML](02-tours-and-modes/KAG_v4.31_tour_pulse_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_tour_pulse_test.md) |
| `KAG_v4.31_tours_test.html` | Вариант сценария первых подсказок | [HTML](02-tours-and-modes/KAG_v4.31_tours_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_tours_test.md) |
| `KAG_v4.31_ui_guide_test.html` | Уточнения интерфейса и пошаговых подсказок | [HTML](02-tours-and-modes/KAG_v4.31_ui_guide_test.html) · [Заметка](02-tours-and-modes/KAG_v4.31_ui_guide_test.md) |

## Исторические тесты КАГ, измерений и ВСУЗИ

| Файл | Тема | |
|---|---|---|
| `KAG_v4.33_IVUS_OCT_drag_test.html` | Перетаскивание ВСУЗИ/ОКТ относительно предилатации | [HTML](03-historical-previews/KAG_v4.33_IVUS_OCT_drag_test.html) · [Заметка](03-historical-previews/KAG_v4.33_IVUS_OCT_drag_test.md) |
| `KAG_v4.33_IVUS_OCT_midpoint_test.html` | Граница перестановки ВСУЗИ/ОКТ и предилатации | [HTML](03-historical-previews/KAG_v4.33_IVUS_OCT_midpoint_test.html) · [Заметка](03-historical-previews/KAG_v4.33_IVUS_OCT_midpoint_test.md) |
| `KAG_v4.33_IVUS_OCT_smooth_test.html` | Плавность перемещения ВСУЗИ/ОКТ | [HTML](03-historical-previews/KAG_v4.33_IVUS_OCT_smooth_test.html) · [Заметка](03-historical-previews/KAG_v4.33_IVUS_OCT_smooth_test.md) |
| `KAG_v4.33_bif_select_test.html` | Ранний выбор техники обычной бифуркации | [HTML](03-historical-previews/KAG_v4.33_bif_select_test.html) · [Заметка](03-historical-previews/KAG_v4.33_bif_select_test.md) |
| `KAG_v4.33_test.html` | ВСУЗИ и ОКТ до стента вынесены на ленту. Общая карточка перечисляет артерии. «Разделить» созда | [HTML](03-historical-previews/KAG_v4.33_test.html) · [Заметка](03-historical-previews/KAG_v4.33_test.md) |
| `KAG_v4.34_test.html` | При переносе ВСУЗИ или ОКТ относительно предилатации сохраняется полная формулировка исследова | [HTML](03-historical-previews/KAG_v4.34_test.html) · [Заметка](03-historical-previews/KAG_v4.34_test.md) |
| `KAG_v4.35_test.html` | Если изменения конструктора затрагивают текст с ручными правками, рамка поля дважды мигает, а | [HTML](03-historical-previews/KAG_v4.35_test.html) · [Заметка](03-historical-previews/KAG_v4.35_test.md) |
| `KAG_v4.36_test.html` | В списке источников коллатералей доступны шунты к добавленным ВТК-2, ВТК-3, ДВ-2, ДВ-3, ЗБВ-2 | [HTML](03-historical-previews/KAG_v4.36_test.html) · [Заметка](03-historical-previews/KAG_v4.36_test.md) |
| `KAG_v4.37_test.html` | ФРК и МРК по третям артерии: первая локализация выбирается по максимальному стенозу, дополните | [HTML](03-historical-previews/KAG_v4.37_test.html) · [Заметка](03-historical-previews/KAG_v4.37_test.md) |
| `KAG_v4.38_test.html` | В пределах одного этапа предилатации одинаковые БК с одинаковым давлением объединяются по обра | [HTML](03-historical-previews/KAG_v4.38_test.html) · [Заметка](03-historical-previews/KAG_v4.38_test.md) |
| `KAG_v4.39_test.html` | В предупреждении о ручных правках кнопки выровнены. Сравнение подсвечивает различия и открывае | [HTML](03-historical-previews/KAG_v4.39_test.html) · [Заметка](03-historical-previews/KAG_v4.39_test.md) |
| `KAG_v4.40_test.html` | При наведении на строку шунта соседние строки сохраняют положение. Кнопка «из МКШ» выровнена п | [HTML](03-historical-previews/KAG_v4.40_test.html) · [Заметка](03-historical-previews/KAG_v4.40_test.md) |
| `KAG_v4.41_test.html` | При наведении и фокусе строки артерий и шунтов сохраняют размер и положение. Кнопки удаления о | [HTML](03-historical-previews/KAG_v4.41_test.html) · [Заметка](03-historical-previews/KAG_v4.41_test.md) |
| `KAG_v4.42_test.html` | В эпикриз выводятся значимые стенозы. МРК и ФРК учитываются по соответствующему участку. Прото | [HTML](03-historical-previews/KAG_v4.42_test.html) · [Заметка](03-historical-previews/KAG_v4.42_test.md) |
| `KAG_v4.43_test.html` | В эпикризе возвращена формулировка 4.32: «ПМЖВ – стеноз до 75%, МРК 0,79 – гемодинамически зна | [HTML](03-historical-previews/KAG_v4.43_test.html) · [Заметка](03-historical-previews/KAG_v4.43_test.md) |

## Двойная бифуркация: мастер, текст, лента

| Файл | Тема | |
|---|---|---|
| `KAG_v4.33_review.html` | Смешанная хронология: первые общие этапы для ленты и протокола | [HTML](04-double-bifurcation/KAG_v4.33_review.html) · [Заметка](04-double-bifurcation/KAG_v4.33_review.md) |
| `KAG_v4.33_review_picker.html` | Уточнение экрана выбора | [HTML](04-double-bifurcation/KAG_v4.33_review_picker.html) · [Заметка](04-double-bifurcation/KAG_v4.33_review_picker.md) |
| `KAG_v4.33_review_ui.html` | Доработка шагов, подписей и редактирования мастера | [HTML](04-double-bifurcation/KAG_v4.33_review_ui.html) · [Заметка](04-double-bifurcation/KAG_v4.33_review_ui.md) |
| `KAG_v4.33_test_лента.html` | Обновляются только изменившиеся плашки | [HTML](04-double-bifurcation/KAG_v4.33_test_%D0%BB%D0%B5%D0%BD%D1%82%D0%B0.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test_%D0%BB%D0%B5%D0%BD%D1%82%D0%B0.md) |
| `KAG_v4.33_test_между_этапами.html` | Вставка отдельного стента/события между этапами двойной группы | [HTML](04-double-bifurcation/KAG_v4.33_test_%D0%BC%D0%B5%D0%B6%D0%B4%D1%83_%D1%8D%D1%82%D0%B0%D0%BF%D0%B0%D0%BC%D0%B8.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test_%D0%BC%D0%B5%D0%B6%D0%B4%D1%83_%D1%8D%D1%82%D0%B0%D0%BF%D0%B0%D0%BC%D0%B8.md) |
| `KAG_v4.33_pre-release1.html` | Нормализация размеров, схемы и текст двойной группы | [HTML](04-double-bifurcation/KAG_v4.33_pre-release1.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release1.md) |
| `KAG_v4.33_pre-release2.html` | Экран выбора техники и направления | [HTML](04-double-bifurcation/KAG_v4.33_pre-release2.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release2.md) |
| `KAG_v4.33_pre-release3.html` | Компактный мастер, вариант А, в стиле обычной бифуркации | [HTML](04-double-bifurcation/KAG_v4.33_pre-release3.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release3.md) |
| `KAG_v4.33_pre-release4.html` | Блокировки техник и порядка | [HTML](04-double-bifurcation/KAG_v4.33_pre-release4.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release4.md) |
| `KAG_v4.33_pre-release5.html` | Штатные ВСУЗИ/ОКТ вместо повторной кнопки внизу | [HTML](04-double-bifurcation/KAG_v4.33_pre-release5.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release5.md) |
| `KAG_v4.33_pre-release6.html` | Контроль ВСУЗИ/ОКТ на карточке конкретного стента | [HTML](04-double-bifurcation/KAG_v4.33_pre-release6.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release6.md) |
| `KAG_v4.33_pre-release7.html` | Подсветка незаполненных полей и уточнение привязки ВСУЗИ | [HTML](04-double-bifurcation/KAG_v4.33_pre-release7.html) · [Заметка](04-double-bifurcation/KAG_v4.33_pre-release7.md) |
| `KAG_v4.33_test15.html` | Ранний мастер и лента двойной бифуркации | [HTML](04-double-bifurcation/KAG_v4.33_test15.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test15.md) |
| `KAG_v4.33_test16.html` | Раннее соединение мастера двойной бифуркации с лентой | [HTML](04-double-bifurcation/KAG_v4.33_test16.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test16.md) |
| `KAG_v4.33_test17.html` | Ранний вариант ленты двойной бифуркации | [HTML](04-double-bifurcation/KAG_v4.33_test17.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test17.md) |
| `KAG_v4.33_test18.html` | Промежуточный мастер и лента | [HTML](04-double-bifurcation/KAG_v4.33_test18.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test18.md) |
| `KAG_v4.33_test19.html` | Промежуточная сборка сохранения двойной бифуркации | [HTML](04-double-bifurcation/KAG_v4.33_test19.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test19.md) |
| `KAG_v4.33_test20.html` | Одна лента и один физический общий стент | [HTML](04-double-bifurcation/KAG_v4.33_test20.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test20.md) |
| `KAG_v4.33_test21.html` | Доработка выбора ДВ и инверсии техник | [HTML](04-double-bifurcation/KAG_v4.33_test21.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test21.md) |
| `KAG_v4.33_test22.html` | Уточнение выбора ветвей и итогового текста двойной группы | [HTML](04-double-bifurcation/KAG_v4.33_test22.html) · [Заметка](04-double-bifurcation/KAG_v4.33_test22.md) |

## Тесты исправлений обычной бифуркации

| Файл | Тема | |
|---|---|---|
| `KAG_v4.34_TIMI.html` | Проверка добавления ограниченного вывода TIMI при ОКС | [HTML](05-stable-fixes-preview/KAG_v4.34_TIMI.html) · [Заметка](05-stable-fixes-preview/KAG_v4.34_TIMI.md) |
| `KAG_v4.34_corrected.html` | Промежуточная сборка перед выпуском обычного мастера | [HTML](05-stable-fixes-preview/KAG_v4.34_corrected.html) · [Заметка](05-stable-fixes-preview/KAG_v4.34_corrected.md) |
| `KAG_v4.34_test_диссекция.html` | Описание диссекции перед конкретным стентом и редактирование конца | [HTML](05-stable-fixes-preview/KAG_v4.34_test_%D0%B4%D0%B8%D1%81%D1%81%D0%B5%D0%BA%D1%86%D0%B8%D1%8F.html) · [Заметка](05-stable-fixes-preview/KAG_v4.34_test_%D0%B4%D0%B8%D1%81%D1%81%D0%B5%D0%BA%D1%86%D0%B8%D1%8F.md) |
| `KAG_v4.34_test(1).html` | Редактирование конца связанного стента после мастера | [HTML](05-stable-fixes-preview/KAG_v4.34_test%281%29.html) · [Заметка](05-stable-fixes-preview/KAG_v4.34_test%281%29.md) |
| `KAG_v4.35_test_schemes-and-pulse.html` | Крупная схема выбора (вариант Б) и три мигания при копировании | [HTML](05-stable-fixes-preview/KAG_v4.35_test_schemes-and-pulse.html) · [Заметка](05-stable-fixes-preview/KAG_v4.35_test_schemes-and-pulse.md) |

## Изолированные тесты интерфейса

| Файл | Тема | |
|---|---|---|
| `KAG_v4.35_New_Year_Test.html` | Двухсекундный новогодний эффект при открытии | [HTML](06-isolated-ui-previews/KAG_v4.35_New_Year_Test.html) · [Заметка](06-isolated-ui-previews/KAG_v4.35_New_Year_Test.md) |
