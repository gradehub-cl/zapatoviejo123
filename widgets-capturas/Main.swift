import SwiftUI
import WidgetKit

struct Tam { let f: WidgetFamily; let w, h: CGFloat; let grupo: String
    var acc: Bool { f == .accessoryCircular || f == .accessoryRectangular } }
let tams = [Tam(f: .systemSmall, w: 158, h: 158, grupo: "chicos"), Tam(f: .systemSmall, w: 170, h: 170, grupo: "chicos"),
            Tam(f: .systemMedium, w: 338, h: 158, grupo: "chicos"), Tam(f: .systemMedium, w: 364, h: 170, grupo: "chicos"),
            Tam(f: .accessoryCircular, w: 76, h: 76, grupo: "chicos"), Tam(f: .accessoryRectangular, w: 172, h: 76, grupo: "chicos"),
            Tam(f: .systemLarge, w: 338, h: 354, grupo: "grandes"), Tam(f: .systemLarge, w: 364, h: 382, grupo: "grandes")]

struct Quien { let id: String; let amigos: Bool; let no: Set<WidgetFamily>; let vista: (WidgetFamily, Caso) -> AnyView }
@MainActor let widgets: [Quien] = [
    Quien(id: "proxima-evaluacion", amigos: false, no: []) { AnyView(ProximaVista(familia: $0, entrada: Entrada(date: $1.ahora, resumen: $1.resumen))) },
    Quien(id: "promedio-general", amigos: false, no: []) { AnyView(PromedioVista(familia: $0, entrada: Entrada(date: $1.ahora, resumen: $1.resumen))) },
    Quien(id: "pendientes", amigos: false, no: [.systemLarge, .accessoryCircular]) { AnyView(PendientesVista(familia: $0, entrada: Entrada(date: $1.ahora, resumen: $1.resumen))) },
    Quien(id: "proxima-clase", amigos: false, no: []) { AnyView(ProximaClaseVista(familia: $0, entrada: Entrada(date: $1.ahora, resumen: $1.resumen))) },
    Quien(id: "hoy-en-la-u", amigos: true, no: []) { AnyView(HoyEnLaUVista(familia: $0, entrada: EntradaAmigos(date: $1.ahora, datos: $1.amigos))) },
]

@MainActor func captura(_ v: AnyView, _ t: Tam, _ esquema: ColorScheme, _ letra: DynamicTypeSize) -> (UIImage, CGSize) {
    let v = AnyView(v.environment(\.dynamicTypeSize, letra))
    let m: CGFloat = t.acc ? 0 : 16
    let caja = CGSize(width: t.w - 2 * m, height: t.h - 2 * m)
    // Lo que la vista pide de verdad cuando se le ofrece la caja: si es más, desborda.
    let pide = UIHostingController(rootView: v.environment(\.colorScheme, esquema)).sizeThatFits(in: caja)
    let marco = v.frame(width: caja.width, height: caja.height).padding(m).frame(width: t.w, height: t.h)
        .background { if t.acc { Color(white: 0.22) } else { Rectangle().fill(.background) } }
        .clipShape(RoundedRectangle(cornerRadius: t.acc ? 12 : 22, style: .continuous))
        .environment(\.colorScheme, esquema).environment(\.locale, Locale(identifier: "es_CL"))
    let r = ImageRenderer(content: marco); r.scale = 2
    return (r.uiImage!, CGSize(width: max(0, pide.width - caja.width), height: max(0, pide.height - caja.height)))
}

@MainActor func todo() {
    // ¿LasQueQuepan baja de filas cuando no cabe? Filas de 30 pt: esperado 5, 3, 1.
    for alto in [160.0, 100, 40] {
        let v = LasQueQuepan(maximo: 5) { n in VStack(spacing: 0) { ForEach(0..<n, id: \.self) { _ in Color.red.frame(height: 30) } } }
        print("PRUEBA|alto \(Int(alto))|filas \(Int(UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 100, height: alto)).height / 30))")
    }
    let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    let grande = dir.appendingPathComponent("letra-grande")
    try! FileManager.default.createDirectory(at: grande, withIntermediateDirectories: true)
    // Letra grande: solo claro y casos 1 y 7 (el bloqueo, oscuro como siempre).
    let pasadas: [(ColorScheme, String, DynamicTypeSize)] = [(.light, "claro", .large), (.dark, "oscuro", .large), (.light, "claro-xxLarge", .xxLarge), (.light, "claro-accessibility1", .accessibility1)]
    let todos = casos
    for q in widgets { for (esquema, modo, letra) in pasadas {
        let esGrande = letra != .large, casos = esGrande ? todos.filter { $0.n == 1 || $0.n == 7 } : todos
        var celdas: [Int: [(Tam, UIImage, CGSize)]] = [:]
        for c in casos {
            celdas[c.n] = tams.filter { !($0.acc && ((esquema == .light && !esGrande) || q.no.contains($0.f))) }.map { t in
                let (img, d) = captura(q.vista(t.f, c), t, t.acc ? .dark : esquema, letra)
                if d.width > 0.6 || d.height > 0.6 { print("DESBORDE|\(q.id)|\(modo)|caso \(c.n)|\(Int(t.w))x\(Int(t.h))|+\(d.width.rounded())w +\(d.height.rounded())h") }
                return (t, img, d)
            }
        }
        for grupo in ["chicos", "grandes"] {
            let ts = celdas[1]!.map(\.0).filter { grupo.isEmpty || $0.grupo == grupo }
            // Las grandes van en tres casos por fila para que la hoja no sea una tira.
            let porFila = grupo == "grandes" ? 2 : 1, g: CGFloat = 18
            let anchoCaso = ts.reduce(g) { $0 + max($1.w, 110) + g }, alto = ts.map(\.h).max()! + 58
            let filas = (casos.count + porFila - 1) / porFila
            let tam = CGSize(width: anchoCaso * CGFloat(porFila), height: alto * CGFloat(filas) + 44)
            let f = UIGraphicsImageRendererFormat(); f.scale = 2; f.opaque = true
            let hoja = UIGraphicsImageRenderer(size: tam, format: f).image { ctx in
                UIColor(white: esquema == .dark ? 0.32 : 0.86, alpha: 1).setFill(); ctx.fill(CGRect(origin: .zero, size: tam))
                let tinta: UIColor = esquema == .dark ? .white : .black
                func rotulo(_ s: String, _ x: CGFloat, _ y: CGFloat, _ n: CGFloat, _ color: UIColor? = nil, _ w: UIFont.Weight = .regular) {
                    (s as NSString).draw(at: CGPoint(x: x, y: y), withAttributes: [.font: UIFont.systemFont(ofSize: n, weight: w), .foregroundColor: color ?? tinta])
                }
                rotulo("\(q.id) · \(modo)", g, 10, 20, nil, .bold)
                for (i, c) in casos.enumerated() {
                    var x = g + CGFloat(i % porFila) * anchoCaso
                    let y = 44 + CGFloat(i / porFila) * alto
                    rotulo("\(c.n). \(q.amigos ? c.tituloAmigos : c.titulo)", x, y, 14, nil, .semibold)
                    for (t, img, d) in celdas[c.n]! where grupo.isEmpty || t.grupo == grupo {
                        let mal = d.width > 0.6 || d.height > 0.6
                        rotulo("\(Int(t.w))×\(Int(t.h))" + (q.no.contains(t.f) ? " (no se ofrece)" : "") + (mal ? " +\(Int(max(d.width, d.height).rounded())) pt" : ""),
                               x, y + 20, 11, mal ? .systemRed : nil, mal ? .bold : .regular)
                        img.draw(at: CGPoint(x: x, y: y + 37))
                        x += max(t.w, 110) + g
                    }
                }
            }
            try! hoja.pngData()!.write(to: (esGrande ? grande : dir).appendingPathComponent("\(q.id)-\(modo)\(grupo.isEmpty ? "" : "-" + grupo).png"))
        }
    } }
    print("LISTO \(dir.path)")
}

@main struct Capturas: App {
    var body: some Scene { WindowGroup { Text("Capturando").task { todo(); exit(0) } } }
}
