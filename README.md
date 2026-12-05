# Генератор протоколов КАГ и стентирования

- KAG.html — актуальная версия (номер в version.txt)
- open.bat — «Открыть КАГ.bat»
- shortcut.bat — «Создать ярлык КАГ.bat»
- kag.ico — значок ярлыка
- src/ — исходники по модулям (css, html, js/…, changelog.txt); порядок частей — src/manifest.json
- build.js — сборка: `node build.js` склеивает src/ в KAG.html
- dev/ — инструменты проверки (эталоны, интерфейс, аудитор); dev/split.py — разбор KAG.html на src/
