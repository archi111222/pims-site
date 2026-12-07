"""Локальный сервер ПИМС для просмотра и проверок: отдаёт корень репозитория на http://127.0.0.1:8770/ (многопоточный — проверки грузят много файлов сразу).
Запуск: python execution/serve.py  (в фоне — оставить окно открытым). Свой порт 8770: на 8765 бывают серверы других проектов.
Если порт занят — сервер не стартует (а не делит порт с чужим), см. сообщение об ошибке."""
import http.server, os, socketserver
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PORT = int(os.environ.get('PIMS_PORT', '8770'))
socketserver.ThreadingTCPServer.allow_reuse_address = False  # на Windows иначе два сервера тихо делят один порт
socketserver.ThreadingTCPServer.daemon_threads = True
socketserver.ThreadingTCPServer.request_queue_size = 128  # очередь соединений: кит грузит десятки фото разом
with socketserver.ThreadingTCPServer(('127.0.0.1', PORT), http.server.SimpleHTTPRequestHandler) as s:
    print(f'http://127.0.0.1:{PORT}/'); s.serve_forever()
