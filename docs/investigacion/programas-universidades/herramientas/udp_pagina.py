#!/usr/bin/env python3
"""Guarda una página de eit.udp.cl y muestra su estructura: títulos y enlaces a PDF en orden.
Uso: python3 -I udp_pagina.py <url> <archivo_salida.html>"""
import sys, os, re, html
AQUI = os.path.dirname(os.path.abspath(__file__))
url, sal = sys.argv[1], sys.argv[2]
sys.argv = ['crawl.py', os.path.join(AQUI, 'udp', '_tmp')]
sys.path.insert(0, AQUI)
import crawl
res = crawl.fetch(url)
print(res['status'], res['err'], len(res['body']))
open(sal, 'w').write(res['body'])
