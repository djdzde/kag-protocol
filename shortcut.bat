@echo off
chcp 65001 >nul
rem Создаёт на рабочем столе ярлык «КАГ» для «Открыть КАГ.bat» из этой же папки — его можно закрепить на панели задач.
cd /d "%~dp0"
set "KAGD=%~dp0"
set "KAGB=%~dp0Открыть КАГ.bat"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$w=New-Object -ComObject WScript.Shell;$b=$env:KAGB;if(-not(Test-Path -LiteralPath $b)){$w.Popup('Рядом с этим файлом нет «Открыть КАГ.bat». Положите оба файла в одну папку с генератором и запустите снова.',0,'Ярлык КАГ',48)|Out-Null;exit};$d=$env:KAGD.TrimEnd('\');$q=[char]34;$l=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'КАГ.lnk'));$l.TargetPath=$env:ComSpec;$l.Arguments='/c '+$q+$b+$q;$l.WorkingDirectory=$d;$l.WindowStyle=7;$l.Description='Генератор протоколов КАГ';$i=Get-ChildItem -LiteralPath $d -Filter '*.ico' -EA SilentlyContinue|Sort-Object Name|Select-Object -First 1;if($i){$l.IconLocation=$i.FullName+',0'};$l.Save();$w.Popup('На рабочем столе создан ярлык «КАГ». Щёлкните по нему правой кнопкой мыши и выберите «Закрепить на панели задач». Старый ярлык можно открепить и удалить.',0,'Ярлык КАГ',64)|Out-Null"
