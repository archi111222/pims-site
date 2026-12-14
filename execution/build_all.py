"""Полная сборка сайта из source/ одной командой, с замком (несколько помощников могут собирать одновременно): python execution/build_all.py
Шаги — как в directives/sborka_i_vykladka.md: make_mk, make_ar, make_ct, build.py, build_site.py. Замок — .tmp/build.lock; ждёт до 10 минут, брошенный замок старше 15 минут снимает."""
import os, subprocess, sys, time

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LOCK = os.path.join(ROOT, '.tmp', 'build.lock')
STEPS = ['source/gen/mk/make_mk.py', 'source/gen/ar/make_ar.py', 'source/gen/ct/make_ct.py', 'source/design/build.py', 'source/design/build_site.py']


def main():
    os.makedirs(os.path.dirname(LOCK), exist_ok=True)
    t0 = time.time()
    while True:
        try:
            fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, str(os.getpid()).encode()); os.close(fd); break
        except FileExistsError:
            if time.time() - os.path.getmtime(LOCK) > 900: os.remove(LOCK); continue
            if time.time() - t0 > 600: print('замок занят больше 10 минут:', LOCK); return 3
            time.sleep(2)
    try:
        env = dict(os.environ, PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
        for st in STEPS:
            r = subprocess.run([sys.executable, os.path.join(ROOT, st)], cwd=ROOT, env=env, capture_output=True, text=True, encoding='utf-8')
            if r.returncode:
                print('ОШИБКА в', st, '\n', (r.stdout + r.stderr)[-2000:]); return 1
        print('сайт собран за', round(time.time() - t0), 'с')
        return 0
    finally:
        try: os.remove(LOCK)
        except OSError: pass


if __name__ == '__main__':
    sys.exit(main())
