@echo off
rem 2026-11-30 perf-audit cloud-10/22/25/26?????????? dry-run ????? --apply?
cd /d G:\ClassTools\web
if not exist deploy\_build mkdir deploy\_build
python deploy\ecs_pg.py retention --days 7 --apply >> deploy\_build\cleanup.log 2>&1
python deploy\ecs_pg.py ppt-chunks --days 7 --apply >> deploy\_build\cleanup.log 2>&1
python deploy\ecs_pg.py backups --days 14 --apply >> deploy\_build\cleanup.log 2>&1
python deploy\ecs_pg.py tool-backup --keep 12 --apply >> deploy\_build\cleanup.log 2>&1
echo [%date% %time%] cleanup done >> deploy\_build\cleanup.log
