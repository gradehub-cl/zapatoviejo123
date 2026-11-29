#!/usr/bin/env python3
"""Lee el texto de los programas de la EIT UDP (udp/txt) y saca, sin interpretar:
identificación (nombre, código, créditos, semestre, requisitos, vigencia) y la
sección de evaluación tal como viene. Marca si aparecen las fórmulas de nota de
presentación y nota final, pero el peso de cada evaluación se lee a mano.

Uso: python3 -I udp_leer.py <carpeta>   → programas.tsv y evaluacion.txt
"""
import sys, os, re, json
SAL = sys.argv[1]
filas = [f for f in json.load(open(os.path.join(SAL, 'listado.json'))) if f.get('archivo')]
def uno(s): return re.sub(r'\s+', ' ', re.sub(r'[\x00-\x08\x0b-\x1f]', '', s)).strip()
def campo(t, patron):
    m = re.search(patron, t, re.I | re.S)
    return uno(m.group(1)) if m else ''
out, ev = [], []
for f in filas:
    t = open(os.path.join(SAL, 'txt', f['archivo'][:-4] + '.txt')).read()
    t = re.sub(r'\n\d+\n--- pág \d+\n', '\n', t)
    m = re.search(r'(?is)\n\s*\d+\.?\s*Descripci[oó]n general de la modalidad de evaluaci[oó]n\s*:?(.*?)(?=\n\s*\d+\.?\s*(?:Planificaci[oó]n|Bibliograf)|\Z)', t)
    if not m: m = re.search(r'(?is)\n[^\n]*\b(?:evaluaci[oó]n(?:es)?|sistema de evaluaci[oó]n)\b[^\n]{0,40}\n(.*?)(?=\n\s*(?:\d+\.?|[IVX]+\.?)\s*(?:Planificaci[oó]n|Bibliograf|Calendar)|\Z)', t)
    sec = m.group(1).strip() if m else ''
    f.update({
        'nombre_pdf': campo(t, r'Nombre de la Asignatura\s*:?\s*([^\n]+)'),
        'codigo_pdf': campo(t, r'C[oó]digos?\s*:?\s*([A-Z]{2,4}[- ]?\d{3,4}[A-Z]?(?:\s*[/,y]\s*[A-Z]{2,4}[- ]?\d{3,4})*)'),
        'creditos': campo(t, r'Cr[eé]ditos\s*:?\s*(\d+)'),
        'semestre_pdf': campo(t, r'Ubicaci[oó]n en el plan de estudios?\s*:?\s*([^\n]+)'),
        'requisitos': campo(t, r'Requisitos?\s*:?\s*([^\n]+)'),
        'vigencia': campo(t, r'Fecha (?:de )?vigencia\s*:?\s*([^\n]+)'),
        'revision': campo(t, r'Fecha (?:de )?revisi[oó]n\s*:?\s*([^\n]+)'),
        'tiene_seccion': 'sí' if sec else 'no',
        'porcentajes': ' '.join(re.findall(r'\d{1,3}(?:[.,]\d)?\s?%', sec)),
        'formula_presentacion': 'sí' if re.search(r'(?i)nota de presentaci[oó]n\s*=|NP\s*=', sec) else 'no',
        'formula_final': uno(' / '.join(re.findall(r'(?i)(?:Nota Final|NF)\s*=\s*[^\n]+', sec))),
        'minimo_presentacion': campo(sec, r'Nota de Presentaci[oó]n\s*(?:≥|>=|mayor o igual a|igual o superior a)\s*(\d[.,]\d)'),
        'eximicion': campo(sec, r'(?i)(eximi[^.]*\.[^.]{0,5}\d?[^.]*\.?)')[:160],
    })
    out.append(f); ev.append('### %s · %s · %s (%s) cred=%s vig=%s\n%s\n' % (f['malla'], f['semestre'], f['nombre'], f['codigo'], f['creditos'], f['vigencia'], sec or '(sin sección de evaluación reconocida)'))
cols = ['malla', 'semestre', 'nombre', 'codigo', 'nombre_pdf', 'codigo_pdf', 'creditos', 'semestre_pdf', 'requisitos', 'revision', 'vigencia', 'tiene_seccion', 'porcentajes', 'formula_presentacion', 'formula_final', 'minimo_presentacion', 'eximicion', 'url']
with open(os.path.join(SAL, 'programas.tsv'), 'w') as o:
    o.write('\t'.join(cols) + '\n')
    for f in out: o.write('\t'.join(uno(str(f.get(c, ''))) for c in cols) + '\n')
open(os.path.join(SAL, 'evaluacion.txt'), 'w').write('\n'.join(ev))
print(len(out), 'programas ·', sum(f['tiene_seccion'] == 'sí' for f in out), 'con sección ·', sum(bool(f['porcentajes']) for f in out), 'con porcentajes ·', sum(bool(f['formula_final']) for f in out), 'con fórmula de nota final')
