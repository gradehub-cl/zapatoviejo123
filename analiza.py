import json, sys
# Resume cada desplazamiento de qa.jsonl: tope, altos, saltos hacia atrás y frenazos.
for ruta in sys.argv[1:]:
    print('==', ruta)
    n = 0
    for linea in open(ruta):
        d = json.loads(linea)
        if d.get('evento') != 'scroll':
            continue
        n += 1
        p = d['puntos']; mx = d['max']
        ys = [y for _, y in p]
        # Velocidad en px/ms entre muestras con tiempo distinto
        v = [((b[1]-a[1])/(b[0]-a[0]), b[0]-a[0], a, b) for a, b in zip(p, p[1:]) if b[0] > a[0]]
        dirn = 1 if ys[-1] >= ys[0] else -1
        # Se ignora el rebote: solo puntos dentro de [0, max]
        atras = [(a, b) for _, _, a, b in v if (b[1]-a[1])*dirn < -3 and 0 <= a[1] <= mx and 0 <= b[1] <= mx]
        hueco = max([dt for _, dt, _, _ in v] or [0])
        ultima = abs(v[-1][0]) if v else 0
        vmax = max([abs(x[0]) for x in v] or [0])
        lejos = 2 < d['tope'] < mx - 2
        # Frenazo: la última muestra aún iba rápido y quedó a medio camino
        frenazo = lejos and ultima > 0.5
        marcas = []
        if frenazo: marcas.append('FRENAZO')
        if atras: marcas.append(f'ATRAS{atras[:3]}')
        if len(d['altos']) > 1: marcas.append('ALTO CAMBIA')
        if d['pagina'][:3] != [0, 0, 0]: marcas.append('PAGINA CORRIDA')
        if hueco > 60: marcas.append(f'hueco {hueco}ms')
        if d['tope'] > mx + 1 or d['tope'] < -1: marcas.append('FUERA DE RANGO')
        print(f"{n:3} t={p[0][0]}-{p[-1][0]} {d['zona'][:46]:46} {d['ini']}->{d['tope']}/{mx} rango[{min(ys)},{max(ys)}] altos={d['altos']} vmax={vmax:.1f} vfin={ultima:.2f} pag={d['pagina']} alto={d['alto']}/{d['visual']} {' '.join(marcas)}")
