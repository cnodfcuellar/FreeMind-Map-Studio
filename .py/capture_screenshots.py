#!/usr/bin/env python3
"""
Script para capturar capturas de pantalla reales en alta resolución de FreeMind Map Studio
usando Google Chrome headless y el servidor de archivos dist/.
Guarda las imágenes directamente en doc/img/.
"""

import http.server
import socketserver
import threading
import subprocess
import time
import os
import sys

PORT = 3335
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DIST_DIR = os.path.join(ROOT_DIR, 'dist')
IMG_DIR = os.path.join(ROOT_DIR, 'doc', 'img', 'screenshots')

if not os.path.exists(DIST_DIR):
    print(f"Error: {DIST_DIR} no existe. Ejecuta 'pnpm build' primero.")
    sys.exit(1)

os.makedirs(IMG_DIR, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST_DIR, **kwargs)
    def log_message(self, format, *args):
        pass  # Silenciar logs HTTP

httpd = socketserver.TCPServer(('127.0.0.1', PORT), Handler)
server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
server_thread.start()
print(f"Servidor HTTP local iniciado en http://127.0.0.1:{PORT}")
time.sleep(1)

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
if not os.path.exists(CHROME_PATH):
    CHROME_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

shots = [
    {
        "file": "screenshot-01-editor-principal.png",
        "url": f"http://127.0.0.1:{PORT}/",
        "size": "1440,900"
    },
    {
        "file": "screenshot-02-panel-contenido.png",
        "url": f"http://127.0.0.1:{PORT}/?tab=content",
        "size": "1440,900"
    },
    {
        "file": "screenshot-03-panel-notas-markdown.png",
        "url": f"http://127.0.0.1:{PORT}/?tab=notes",
        "size": "1440,900"
    },
    {
        "file": "screenshot-04-panel-iconoteca.png",
        "url": f"http://127.0.0.1:{PORT}/?tab=icons",
        "size": "1440,900"
    },
    {
        "file": "screenshot-05-panel-nubes.png",
        "url": f"http://127.0.0.1:{PORT}/?tab=clouds",
        "size": "1440,900"
    },
    {
        "file": "screenshot-06-panel-tema-lienzo.png",
        "url": f"http://127.0.0.1:{PORT}/?tab=theme",
        "size": "1440,900"
    },
    {
        "file": "screenshot-07-outline-arbol.png",
        "url": f"http://127.0.0.1:{PORT}/?outline=true",
        "size": "1440,900"
    },
    {
        "file": "screenshot-08-buscador-spotlight.png",
        "url": f"http://127.0.0.1:{PORT}/?filter=true",
        "size": "1440,900"
    },
    {
        "file": "screenshot-09-galeria-plantillas.png",
        "url": f"http://127.0.0.1:{PORT}/?modal=templates",
        "size": "1440,900"
    },
    {
        "file": "screenshot-10-exportacion-formatos.png",
        "url": f"http://127.0.0.1:{PORT}/?modal=export",
        "size": "1440,900"
    },
    {
        "file": "screenshot-11-impresion-pdf-mural.png",
        "url": f"http://127.0.0.1:{PORT}/?modal=pdf",
        "size": "1440,900"
    },
    {
        "file": "screenshot-12-linea-tiempo-historial.png",
        "url": f"http://127.0.0.1:{PORT}/?modal=history",
        "size": "1440,900"
    },
    {
        "file": "screenshot-13-paleta-comandos.png",
        "url": f"http://127.0.0.1:{PORT}/?modal=command",
        "size": "1440,900"
    },
    {
        "file": "screenshot-14-presentacion-dinamica.png",
        "url": f"http://127.0.0.1:{PORT}/?presentation=true&pType=dynamic",
        "size": "1440,900"
    },
    {
        "file": "screenshot-15-presentacion-clasica.png",
        "url": f"http://127.0.0.1:{PORT}/?presentation=true&pType=classic",
        "size": "1440,900"
    },
    {
        "file": "screenshot-16-presentacion-elaborada.png",
        "url": f"http://127.0.0.1:{PORT}/?presentation=true&pType=elaborate",
        "size": "1440,900"
    },
    {
        "file": "screenshot-17-tema-claro.png",
        "url": f"http://127.0.0.1:{PORT}/?theme=claro&outline=true&tab=format",
        "size": "1440,900"
    },
    {
        "file": "screenshot-18-tema-sepia.png",
        "url": f"http://127.0.0.1:{PORT}/?theme=sepia&outline=true&tab=notes",
        "size": "1440,900"
    }
]

print(f"Tomando {len(shots)} capturas de pantalla de la aplicación real...")
success_count = 0

for item in shots:
    out_file = os.path.join(IMG_DIR, item["file"])
    cmd = [
        CHROME_PATH,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        f"--screenshot={out_file}",
        f"--window-size={item['size']}",
        "--virtual-time-budget=4000",
        item["url"]
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        if os.path.exists(out_file) and os.path.getsize(out_file) > 10000:
            print(f"  [OK] {item['file']} ({os.path.getsize(out_file):,} bytes)")
            success_count += 1
        else:
            print(f"  [FALLO] {item['file']}: tamaño inválido o no creado")
    except Exception as e:
        print(f"  [ERROR] {item['file']}: {e}")

httpd.shutdown()
print(f"Captura completada: {success_count}/{len(shots)} imágenes generadas con éxito.")
