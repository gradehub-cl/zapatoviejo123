---
name: manejar-simulador-ios
description: Abrir, tocar, escribir y revisar la app de GradeHub en el simulador de iPhone de un Mac del equipo (teclado, márgenes, texto grande, permisos, avisos, enlaces). Solo macOS con Xcode; en la nube usa probar-pantallas.
---

# Manejar el simulador de iPhone

Los guiones de `scripts/` son de
[conorluddy/ios-simulator-skill](https://github.com/conorluddy/ios-simulator-skill),
commit `86fb9ba` (v1.8.0, MIT, ver `LICENSE`), sin cambios. Trajimos 17 de 31:
quedaron fuera los que borran o restauran simuladores y los que no usamos.

> **Sin probar con nuestra app (24-12-2026).** Se comprobó en Linux que los
> guiones cargan, nada más. La primera vez que la uses, parte por «Primera vez» y
> corrige acá lo que no calce.

## Cuándo

- Para lo que el navegador no muestra: teclado, notch, rebote, texto grande del
  sistema, permisos, avisos y enlaces que abren la app.
- Para recorridos que ya existen, usa el nuestro: `tests/ios-sensacion.simulador.py`
  (`testGestos`, `testTeclado`, `testRecorrido`). Trae sesión y datos inventados.
- Un simulador no es un iPhone: no prueba fluidez ni vibración. Dilo en la PR.

## Primera vez

Necesita Mac con Apple silicon, macOS 15, Xcode 26, Python 3.12 y `idb`.

```bash
G="$PWD/.claude/skills/manejar-simulador-ios/scripts"
bash "$G/sim_health_check.sh"
```

Si falta `idb`, pídele a la persona del Mac que lo instale
(`brew install facebook/fb/idb`): no instales programas en su computador sin su ok.

## Pasos

1. Deja la app en el simulador según [ios](../../../docs/guia/ios.md)
   (`npm run ios:preparar`, nunca `ios:rama`, y compilar).
2. Abre y mira:

   ```bash
   python3 "$G/simctl_boot.py" --name "iPhone 17 Pro" --wait-ready
   python3 "$G/app_launcher.py" --launch cl.gradehub.app
   python3 "$G/screen_mapper.py" --deep
   ```

   La app es una web adentro de una ventana nativa. Sin `--deep` es probable que
   salga casi vacía.
3. Toca **por el nombre**, no por coordenadas: las que entrega `--deep` son
   relativas a la web y caen corridas.

   ```bash
   python3 "$G/navigator.py" --find-exact "Agenda" --tap
   ```

   Si el nombre se repite, usa un botón con nombre único. Si un botón nuestro no
   tiene nombre, es un error de accesibilidad de la app: arréglalo ahí.
4. Después de cada toque vuelve a mirar. Que diga «tapped» no prueba que pasó algo.
5. Saca foto solo para revisar el diseño: `xcrun simctl io booted screenshot /tmp/x.png`.

| Para | Guion |
|---|---|
| Claro, oscuro y letra grande | `appearance.py --theme dark --text-size XL` (al final, `--reset`) |
| Teclado y escribir | `keyboard.py --type "abc"`; con tildes, `navigator.py --set-value` |
| Deslizar | `gesture.py --swipe up` |
| Un enlace | `app_launcher.py --open-url "cl.gradehub.app://agenda"` |
| Permisos y avisos | `privacy_manager.py`, `push_notification.py` |
| Comparar dos fotos | `visual_diff.py antes.png despues.png` |
| Errores | `log_monitor.py --app cl.gradehub.app --duration 30s` |
| Accesibilidad de la pantalla | `accessibility_audit.py` |

Todos aceptan `--help`. Los nombres exactos de opciones salen de ahí.

## Cuidado con el Mac de otra persona

- Apaga solo los simuladores que prendiste tú, por su identificador. Nada de `--all`.
- `--uninstall` borra los datos de la app: pregunta antes y no uses `--yes` por tu cuenta.
- Datos inventados. No entres con una cuenta real ni escribas claves.
