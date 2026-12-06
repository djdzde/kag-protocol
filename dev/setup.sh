#!/bin/bash
# Подготовка рабочей среды в новой сессии: зависимости, рабочая папка с инструментами, сборка, проверка.
# bash /home/claude/kag-protocol/dev/setup.sh [nocheck]
set -e
R=/home/claude/kag-protocol; W=/home/claude/work
mkdir -p "$W" /mnt/user-data/outputs
cp -r "$R/dev/." "$W/"
cd "$W"
[ -f package.json ] || npm init -y >/dev/null
# playwright берётся глобальный (в среде он уже есть вместе с браузером); локально ставить НЕЛЬЗЯ —
# другая версия не найдёт браузер. Если глобального нет: npm i -g playwright && npx playwright install chromium
node -e "require.resolve('playwright')" 2>/dev/null || { npm i -g playwright >/dev/null 2>&1 && npx playwright install chromium >/dev/null 2>&1; }
npm i pngjs @fontsource/ibm-plex-sans acorn >/dev/null 2>&1
for d in st0 ui et m3; do ln -sfn "$W/node_modules" "$W/$d/node_modules"; done
python3 -c "import PIL" 2>/dev/null || pip install pillow --break-system-packages -q
cd "$R" && node build.js /mnt/user-data/outputs/kag2.html
cmp KAG.html /mnt/user-data/outputs/kag2.html && echo "сборка совпадает с KAG.html в репозитории"
cat version.txt; echo
if [ "$1" != "nocheck" ]; then cd "$W" && ./check.sh; fi
