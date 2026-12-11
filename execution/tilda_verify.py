"""Сверка опубликованной страницы Тильды с собранными блоками: python execution/tilda_verify.py <адрес страницы> [id блока …]
Скачивает страницу (с ?v=… от кэша), находит в ней каждый блок по data-pims-ver и сравнивает код блока (секция, стили, скрипт) с tilda/blocks/<id>.html побайтно;
при расхождении показывает первое место различия. Так видно, что код дошёл до Тильды целиком и без искажений, и какая версия опубликована."""
import os, re, sys, time, urllib.request, html as H

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def main():
    url = sys.argv[1]; ids = sys.argv[2:]
    page = urllib.request.urlopen(urllib.request.Request(url + ('&' if '?' in url else '?') + 'v=' + str(int(time.time())), headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}), timeout=60).read().decode('utf-8')
    found = re.findall(r'data-pims-ver="([^"]+)"', page)
    print('на странице блоков с меткой версии:', len(found), found)
    bad = 0
    for bid in ids:
        local = open(os.path.join(ROOT, 'tilda', 'blocks', bid + '.html'), encoding='utf-8').read().strip()
        ver = re.search(r'data-pims-ver="([^"]+)"', local).group(1)
        i = page.find('<section class="pims-b-' + bid + '"')
        if i < 0: print(bid, '— нет на странице'); bad += 1; continue
        # конец блока: закрывающий </script> (или </style>, если скрипта нет) после секции
        tail = '</script>' if '<script>' in local else '</style>'
        j = page.find(tail, i) + len(tail)
        pub = page[i:j].strip()
        if pub == local:
            print(f'{bid}: совпадает побайтно ({len(local.encode())} байт), версия {ver}')
            continue
        sq = lambda s: re.sub(r'\s+', ' ', s).strip()
        if sq(pub) == sq(local):   # Тильда при сохранении меняет переводы строк в разметке на пробелы (в скриптах — оставляет)
            print(f'{bid}: совпадает с точностью до пробелов (Тильда меняет переводы строк; {len(local.encode())} байт), версия {ver}')
            continue
        bad += 1
        k = next((n for n, (a, b) in enumerate(zip(pub, local)) if a != b), min(len(pub), len(local)))
        print(f'{bid}: РАЗНИЦА — опубликовано {len(pub)} симв., в файле {len(local)}; первое отличие на {k}:')
        print('   Тильда:', repr(pub[max(0, k - 80):k + 80]))
        print('   файл:  ', repr(local[max(0, k - 80):k + 80]))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
