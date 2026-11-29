#!/usr/bin/env python3
"""Escuela de Informática y Telecomunicaciones UDP (eit.udp.cl/asignaturas/).

La página trae una pestaña por malla (2026, 2020, 2010, 2004, CFG) y, dentro,
un título por semestre con un enlace por asignatura («Nombre | Código X»).
Arma el listado de todas y baja los programas de las mallas pedidas, más los
folletos de malla. Mismas reglas de lectura que crawl.py.

Uso: python3 -I udp_eit.py <carpeta> listar            (solo lee la página ya guardada)
     python3 -I udp_eit.py <carpeta> bajar 2026 2020   (baja los PDF de esas mallas)
"""
import sys, os, re, html, json, shutil
AQUI = os.path.dirname(os.path.abspath(__file__))
SAL, modo, mallas = sys.argv[1], sys.argv[2], sys.argv[3:]
sys.argv = ['crawl.py', os.path.join(SAL, '_tmp')]
sys.path.insert(0, AQUI)
import crawl
import urllib.parse as up
PAG = 'https://eit.udp.cl/asignaturas/'
FOLLETOS = ['https://eit.udp.cl/cms/wp-content/uploads/2025/12/INGENIERIA-CIVIL-EN-INFORMATICA-Y-TELECOMUNICACIONES.pdf',
            'https://eit.udp.cl/cms/wp-content/uploads/2022/06/Malla-EIT-1.pdf']

def limpio(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def listado(cuerpo):
    cuerpo = re.sub(r'(?is)<(script|style)\b.*?</\1>', '', cuerpo)
    etiquetas = {m.group(1): limpio(m.group(2)) for m in re.finditer(r'(?is)<a[^>]*href="#(tab_\d+)"[^>]*>(.*?)</a>', cuerpo)}
    filas, tab, sem = [], '', ''
    for m in re.finditer(r'(?is)<div[^>]*\bid="(tab_\d+)"|<h2[^>]*>(.*?)</h2>|<a[^>]*href="([^"]+\.pdf)"[^>]*>(.*?)</a>', cuerpo):
        if m.group(1): tab, sem = etiquetas.get(m.group(1), m.group(1)), ''
        elif m.group(2) is not None: sem = limpio(m.group(2))
        elif tab:
            t = limpio(m.group(4)); n, _, c = t.partition('|')
            filas.append({'malla': tab.replace('Malla ', ''), 'semestre': sem.replace('Asignaturas ', ''), 'nombre': n.strip(),
                          'codigo': re.sub(r'(?i)^c[oó]digo\s*', '', c.strip()), 'url': up.urljoin(PAG, m.group(3))})
    return filas

def bajar(url, dest):
    if os.path.exists(dest): return 200
    res = crawl.fetch(url, 9000000)
    tmp = os.path.join(crawl.OUT, '_body.tmp')
    if res['status'] == 200 and os.path.exists(tmp) and open(tmp, 'rb').read(5) == b'%PDF-':
        shutil.copyfile(tmp, dest); return 200
    return res['status'] if res['status'] != 200 else -3   # -3: respondió 200 pero no es un PDF

if __name__ == '__main__':
    os.makedirs(os.path.join(SAL, 'pdf'), exist_ok=True)
    filas = listado(open(os.path.join(SAL, 'asignaturas.html')).read())
    json.dump(filas, open(os.path.join(SAL, 'listado.json'), 'w'), ensure_ascii=False, indent=0)
    cuenta = {}
    for f in filas: cuenta[f['malla']] = cuenta.get(f['malla'], 0) + 1
    print('listado:', len(filas), cuenta)
    if modo == 'bajar':
        for i, u in enumerate(FOLLETOS):
            print('folleto', bajar(u, os.path.join(SAL, 'folleto%d.pdf' % (i + 1))), u, flush=True)
        for f in filas:
            if f['malla'] not in mallas: continue
            nombre = '%s_%s' % (f['malla'], os.path.basename(up.unquote(f['url'])))
            f['archivo'] = nombre
            st = bajar(f['url'], os.path.join(SAL, 'pdf', nombre)); f['estado'] = st
            print('%-5s %-12s %4s %s' % (f['malla'], f['semestre'][:12], st, nombre), flush=True)
            if st in (403, 429): print('Host detenido:', st); break
        json.dump(filas, open(os.path.join(SAL, 'listado.json'), 'w'), ensure_ascii=False, indent=0)
        print('peticiones:', crawl.nreq[0])
