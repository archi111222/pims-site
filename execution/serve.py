"""Локальный сервер для просмотра и проверок: отдаёт корень репозитория на http://localhost:8765/ (многопоточный — проверки грузят много файлов сразу)
Запуск: python execution/serve.py  (в фоне — оставить окно открытым)"""
import http.server, os, socketserver
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True
with socketserver.ThreadingTCPServer(('', 8765), http.server.SimpleHTTPRequestHandler) as s:
    print('http://localhost:8765/'); s.serve_forever()
