---
name: preparar-build-ios
description: Preparar y comprobar un build de la app iOS de GradeHub desde la rama ios antes de archivarlo y subirlo a TestFlight o al App Store.
---

# Preparar un build de iOS

Corre en un Mac con Xcode. Detalle en [ios](../../../docs/guia/ios.md).

## 1. Rama y versión

```bash
git switch ios && git pull --ff-only
npm ci
npm test -- --resumen
```

- Con tests rojos no hay build.
- Sube `CURRENT_PROJECT_VERSION` (número de build) en
  `ios/App/App.xcodeproj/project.pbxproj`, en todas sus apariciones, por PR a
  `ios`. Mira el número en `ios` (la copia de `main` puede ir un paso atrás), y confirma en
  App Store Connect que el siguiente esté libre: un número ya subido se rechaza.
- `MARKETING_VERSION` cambia cuando el equipo decide una versión nueva para la
  tienda. Una versión ya aprobada no recibe más builds: lo siguiente necesita una
  versión mayor (pasó con la 1.0.1, #1866). También va en todas sus apariciones.
- Revisa que lo que debe ir en el build ya esté mergeado en `ios`.

## 2. Meter la web en la app

```bash
npm run ios:preparar            # NO ios:rama: esa carga desde ios.gradehub.pages.dev
python3 bin/verificar-build-ios.py
```

El verificador falla si la configuración copiada trae `server.url`, si falta la
web o si un script de `index.html` no quedó empaquetado. El target lo vuelve a
correr en cada build Release, incluido Archive.

## 3. Firma

- Nunca commitees un Team ni un Bundle ID: cada uno usa
  `ios/App/Firma.local.xcconfig`, que git ignora.
- Si `project.pbxproj` aparece modificado sin que lo hayas tocado (Xcode escribió
  el Team), no lo subas. Si Xcode ofrece «Update to recommended settings»,
  apreta Cancel.

## 4. Compilar, archivar y subir

- Prueba primero en el simulador, sin firmar (comando en la guía de iOS).
- Archive: en Xcode (Product → Archive) o con `xcodebuild archive`, esquema
  `App`, configuración Release.
- El archive debe decir el equipo GradeHub SpA, no una cuenta personal.
- Subida: desde Xcode Organizer con la cuenta del equipo. Si falla con
  `Actor/relationships/providerId` (pasa en el Mac de Martín), exporta el `.ipa` y
  súbelo con Transporter. La otra vía es
  `xcodebuild -exportArchive -allowProvisioningUpdates` y una clave de API de
  App Store Connect con rol Admin (`-authenticationKeyPath`,
  `-authenticationKeyID`, `-authenticationKeyIssuerID`). Una clave App Manager
  no alcanza para firmar. Las claves viven fuera del repo y nunca se pegan en
  el chat.
- Después de subir, anota en la PR o el issue de la versión qué número de build
  quedó y qué PRs trae.

## 5. Al terminar

Vuelve a correr `npm run ios:rama` si vas a seguir probando la rama compartida, y
deja `git status` limpio: `ios/App/App/public/` y la configuración copiada son
generados y no se commitean.
