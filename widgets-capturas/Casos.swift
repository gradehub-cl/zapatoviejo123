import Foundation

// Datos inventados. Mismo formato que demoWidgets() en App/WidgetsPlugin.swift.
struct Caso { let n: Int; let titulo: String; let tituloAmigos: String; let resumen: Resumen?; let amigos: AmigosHoy?; var ahora = ahoraFija }

private let chile = TimeZone(identifier: "America/Santiago")!
private func fmt(_ p: String) -> DateFormatter {
    let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = chile; f.dateFormat = p; return f
}
private let dia = fmt("yyyy-MM-dd"), hm = fmt("HH:mm")
private func mas(_ d: Double, _ b: Date) -> Date { b.addingTimeInterval(d * 86400) }
private typealias O = [String: Any]
private let nada = NSNull()

private func clase(_ id: String, _ ramo: String, _ sigla: String?, _ sala: String, _ tipo: String, _ min: Double, _ dura: Double = 70, _ b: Date = ahoraFija) -> O {
    let i = b.addingTimeInterval(min * 60), f = i.addingTimeInterval(dura * 60)
    var o: O = ["id": "\(id):\(min)", "ramoId": id, "ramo": ramo, "fecha": dia.string(from: i), "inicio": hm.string(from: i), "fin": hm.string(from: f),
                "inicioAt": Clases.instante.string(from: i), "finAt": Clases.instante.string(from: f), "sala": sala, "tipo": tipo]
    if let sigla { o["sigla"] = sigla }
    return o
}
private func eval(_ id: String, _ ramo: String, _ sigla: String?, _ color: String, _ ev: String, _ dias: Double, _ nec: String?, _ parte: Double?, hora: String? = nil, sala: String? = nil, margen: Bool = false, no: Bool = false, _ b: Date = ahoraFija) -> O {
    var o: O = ["ramoId": id, "ramo": ramo, "color": color, "evaluacion": ev, "fecha": dia.string(from: mas(dias, b))]
    if let sigla { o["sigla"] = sigla }; if let nec { o["necesitas"] = nec }; if let parte { o["parte"] = parte }
    if let hora { o["hora"] = hora }; if let sala { o["sala"] = sala }
    if margen { o["margen"] = true }; if no { o["inalcanzable"] = true }
    return o
}
private func ramo(_ id: String, _ n: String, _ c: String, _ p: Double?, _ niv: String?) -> O {
    ["id": id, "nombre": n, "color": c, "promedio": p ?? nada, "nivel": niv ?? nada]
}
private func pend(_ t: String, _ id: String, _ r: String, _ s: String?, _ c: String, _ ev: String, _ f: String? = nil) -> O {
    ["tipo": t, "ramoId": id, "ramo": r, "sigla": s ?? nada, "color": c, "evaluacion": ev, "fecha": f ?? nada]
}
private func resumen(prom: (Double, String)?, ramos: [O], agenda: [O], pendientes: [O], clases: [O], stats: O?, escala: O = ["min": 1, "max": 7, "aprueba": 4, "paso": 0.1], terminadas: Bool = false, conHorario: Bool = true, _ b: Date = ahoraFija) -> Resumen {
    var o: O = ["version": 1, "actualizado": "2026-11-11T13:30:00Z", "fechaHoy": dia.string(from: b), "ramos": ramos, "agenda": agenda,
                "pendientes": pendientes, "conHorario": conHorario, "clasesProximas": clases, "escala": escala, "promedio": prom.map { ["oficial": $0.0, "nivel": $0.1] as O } ?? nada]
    if let stats { o["estadisticas"] = stats }
    if terminadas { o["clasesTerminadas"] = true }
    return try! JSONDecoder().decode(Resumen.self, from: JSONSerialization.data(withJSONObject: o))
}
private func rango(_ p: String, _ t: String, _ np: String, _ nt: String) -> O { ["piso": p, "techo": t, "nivelPiso": np, "nivelTecho": nt] }

private let ramos6 = [ramo("a", "Cálculo II", "#7F77DD", 4.6, "good"), ramo("b", "Física", "#1D9E75", 3.8, "bad"), ramo("c", "Programación", "#D85A30", 5.9, "good"),
                      ramo("d", "Economía", "#378ADD", 4.2, "warn"), ramo("e", "Química", "#BA7517", 6.1, "good"), ramo("f", "Teología", "#D4537E", 5.5, "good")]
private func normal(_ b: Date) -> Resumen {
    resumen(prom: (5.3, "good"), ramos: ramos6, agenda: [
        eval("a", "Cálculo II", "MAT1620", "#7F77DD", "Interrogación 2", 2, "3.7", 30, hora: "17:30", sala: "Sala B12", b),
        eval("b", "Física", "FIS1514", "#1D9E75", "Control 4", 3, "5.2", 10, b),
        eval("c", "Programación", "IIC1103", "#D85A30", "Tarea 3", 6, "1.0", nil, margen: true, b),
        eval("d", "Economía", "EAE1110", "#378ADD", "Prueba 2", 8, "4.4", 35, b),
        eval("a", "Cálculo II", "MAT1620", "#7F77DD", "Examen", 11, "3.9", 40, b)],
        pendientes: [pend("recorregir", "b", "Física", "FIS1514", "#1D9E75", "Control 3", dia.string(from: mas(2, b))),
                     pend("sin-nota", "e", "Química", "QIM100", "#BA7517", "Laboratorio 5"), pend("sin-fecha", "f", "Teología", "TTF012", "#D4537E", "Ensayo final")],
        clases: [clase("a", "Cálculo II", "MAT1620", "K201", "CLAS", -20, 70, b), clase("b", "Física", "FIS1514", "Lab 3", "LAB", 80, 70, b),
                 clase("c", "Programación", "IIC1103", "B12", "AYUD", 1420, 70, b), clase("a", "Cálculo II", "MAT1620", "K201", "CLAS", 2860, 70, b)],
        stats: ["avance": 62, "rango": rango("4.1", "6.2", "warn", "good"), "exigente": ["ramoId": "b", "ramo": "Física", "color": "#1D9E75", "necesitas": "5.2"] as O], b)
}

private func amigo(_ n: String, _ bl: [(Double, Double)], sala: String? = "B12", _ b: Date = ahoraFija) -> O {
    ["id": n, "nombre": n, "inicial": String(n.prefix(1)), "bloques": bl.map { x -> O in
        let i = b.addingTimeInterval(x.0 * 60), f = b.addingTimeInterval(x.1 * 60)
        return ["fecha": dia.string(from: i), "inicioAt": Clases.instante.string(from: i), "finAt": Clases.instante.string(from: f), "sala": sala ?? nada]
    }]
}
private func amigos(_ l: [O], _ b: Date = ahoraFija, total: Int? = nil, terminadas: Bool = false) -> AmigosHoy {
    var o: O = ["version": 1, "actualizado": "", "fechaHoy": dia.string(from: b), "total": total ?? l.count, "amigos": l]
    if terminadas { o["clasesTerminadas"] = true }
    return try! JSONDecoder().decode(AmigosHoy.self, from: JSONSerialization.data(withJSONObject: o))
}
private let libre: [(Double, Double)] = [(-120, -50), (60, 130)], enClase: [(Double, Double)] = [(-30, 40)], llega: [(Double, Double)] = [(180, 250)]
private func amigosNormal(_ b: Date) -> AmigosHoy {
    amigos([amigo("Sofía", libre, b), amigo("Isi", [(-150, -80), (150, 220)], b), amigo("Tomás", enClase, b), amigo("Beto", enClase, sala: nil, b), amigo("Matías", llega, b)], b)
}

private let largo = "Introducción a la Programación y Pensamiento Computacional"
private let evLarga = "Presentación final del proyecto de investigación aplicada"
private let colores = ["#7F77DD", "#1D9E75", "#D85A30", "#378ADD", "#BA7517", "#D4537E", "#5B8C2A", "#8A4FBF", "#C0392B"]
private let vieja = mas(-10, ahoraFija)

let casos: [Caso] = [
    Caso(n: 1, titulo: "Normal: 6 ramos, 5 evaluaciones", tituloAmigos: "Normal: 5 amigos", resumen: normal(ahoraFija), amigos: amigosNormal(ahoraFija)),
    Caso(n: 2, titulo: "Sin sesión (resumen nil)", tituloAmigos: "Sin datos (nil)", resumen: nil, amigos: nil),
    Caso(n: 3, titulo: "Sin ramos", tituloAmigos: "Sin amigos agregados",
         resumen: resumen(prom: nil, ramos: [], agenda: [], pendientes: [], clases: [], stats: nil, conHorario: false), amigos: amigos([])),
    Caso(n: 4, titulo: "Entre semestres", tituloAmigos: "Amigos sin clases hoy",
         resumen: resumen(prom: nil, ramos: [], agenda: [], pendientes: [], clases: [], stats: nil, terminadas: true, conHorario: false), amigos: amigos([amigo("Sofía", []), amigo("Tomás", [])])),
    Caso(n: 5, titulo: "Todo cerrado", tituloAmigos: "Todos llegan más tarde",
         resumen: resumen(prom: (5.0, "good"), ramos: ramos6, agenda: [], pendientes: [], clases: [],
                          stats: ["avance": 100, "rango": rango("5.0", "5.0", "good", "good"), "exigente": nada], terminadas: true),
         amigos: amigos([amigo("Matías", llega), amigo("Sofía", [(240, 310)])])),
    Caso(n: 6, titulo: "TAV: un ramo, clases diarias", tituloAmigos: "Un solo amigo, libre",
         resumen: resumen(prom: (4.8, "good"), ramos: [ramo("a", "Cálculo II", "#7F77DD", 4.8, "good")],
                          agenda: [eval("a", "Cálculo II", "MAT1620", "#7F77DD", "Examen", 1, "3.2", 40, hora: "10:00")], pendientes: [],
                          clases: (0..<5).map { clase("a", "Cálculo II", "MAT1620", "K201", "CLAS", 60 + Double($0) * 1440, 170) },
                          stats: ["avance": 60, "rango": rango("3.3", "5.7", "bad", "good"), "exigente": ["ramoId": "a", "ramo": "Cálculo II", "color": "#7F77DD", "necesitas": "3.2"] as O]),
         amigos: amigos([amigo("Sofía", libre)])),
    Caso(n: 7, titulo: "Nombres largos, 9 ramos, sin sigla", tituloAmigos: "Nombres largos, 9 amigos",
         resumen: resumen(prom: (5.3, "good"), ramos: (0..<9).map { ramo("r\($0)", largo, colores[$0], [4.6, 3.8, 5.9, 4.0, 6.1, 5.5, 7.0, 3.2, 5.0][$0], ["good", "bad", "good", "warn", "good", "good", "good", "bad", "good"][$0]) },
                          agenda: (0..<7).map { eval("r\($0)", largo, nil, colores[$0], evLarga, [0, 1, 3, 12, 20, 25, 30][$0], $0 == 2 ? nil : ["4.4", "6.9", "", "3.9", "5.0", "4.1", "4.0"][$0], [25, 100, 30, 15, nil, 10, 5][$0], hora: "17:30", sala: "Auditorio Ninoslav Bralic", no: $0 == 2) },
                          pendientes: (0..<4).map { pend(["recorregir", "sin-nota", "sin-fecha", "sin-nota"][$0], "r\($0)", largo, nil, colores[$0], evLarga, $0 == 0 ? dia.string(from: mas(14, ahoraFija)) : nil) },
                          clases: (0..<7).map { clase("r\($0)", largo, nil, "Auditorio Ninoslav Bralic", "Ayudantía", -20 + Double($0) * 720) },
                          stats: ["avance": 62, "rango": rango("4.1", "6.2", "warn", "good"), "exigente": ["ramoId": "r1", "ramo": largo, "color": "#1D9E75", "necesitas": "6.9"] as O]),
         amigos: amigos((0..<9).map { amigo(["María Fernanda Etcheverría", "Juan Sebastián Undurraga", "Maximiliano Goycoolea", "Francisca Javiera Larraín", "Bartolomé Irarrázaval", "Constanza Valdivieso", "José Tomás Errázuriz", "Magdalena Sotomayor", "Cristóbal Fuenzalida"][$0], [libre, enClase, llega][$0 % 3], sala: "Auditorio Ninoslav Bralic") })),
    Caso(n: 8, titulo: "USM 0–100, promedio 100", tituloAmigos: "Todos en clases",
         resumen: resumen(prom: (100, "good"), ramos: [ramo("a", "Matemática II", "#7F77DD", 100, "good"), ramo("b", "Física 110", "#1D9E75", 48, "bad"), ramo("c", "Programación", "#D85A30", 100, "good"),
                                                       ramo("d", "Química", "#378ADD", 57, "warn"), ramo("e", "Humanista", "#BA7517", 92, "good"), ramo("f", "Inglés", "#D4537E", 100, "good")],
                          agenda: [eval("a", "Matemática II", "MAT022", "#7F77DD", "Certamen 2", 2, "100", 35, hora: "15:40", sala: "Sala P203"),
                                   eval("b", "Física 110", "FIS110", "#1D9E75", "Certamen 3", 3, "72", 30), eval("c", "Programación", "IWI131", "#D85A30", "Tarea 3", 6, nil, 10, margen: true),
                                   eval("d", "Química", "QUI010", "#378ADD", "Control 4", 8, nil, 5, no: true)],
                          pendientes: [pend("sin-nota", "b", "Física 110", "FIS110", "#1D9E75", "Certamen 2")],
                          clases: [clase("a", "Matemática II", "MAT022", "P203", "CAT", 45), clase("b", "Física 110", "FIS110", "M301", "CAT", 200)],
                          stats: ["avance": 62, "rango": rango("55", "100", "warn", "good"), "exigente": ["ramoId": "b", "ramo": "Física 110", "color": "#1D9E75", "necesitas": "100"] as O],
                          escala: ["min": 0, "max": 100, "aprueba": 55, "paso": 1]),
         amigos: amigos([amigo("Tomás", enClase), amigo("Beto", [(-60, 90)], sala: "Lab 3"), amigo("Dani", enClase, sala: nil)])),
    Caso(n: 9, titulo: "Resumen de hace 10 días", tituloAmigos: "Datos de hace 10 días", resumen: normal(vieja), amigos: amigosNormal(vieja)),
    Caso(n: 10, titulo: "Receso: con horario, sin clases; prueba de las 08:30 ya pasó", tituloAmigos: "Semestre cerrado, 5 amigos",
         resumen: resumen(prom: (5.3, "good"), ramos: ramos6, agenda: [
             eval("b", "Física", "FIS1514", "#1D9E75", "Control 4", 0, "5.2", 10, hora: "08:30", sala: "Lab 3"),
             eval("a", "Cálculo II", "MAT1620", "#7F77DD", "Interrogación 2", 0, "3.7", 30, hora: "17:30", sala: "B12"),
             eval("d", "Economía", "EAE1110", "#378ADD", "Prueba 2", 8, "4.4", 35)], pendientes: [], clases: [],
             stats: ["avance": 62, "rango": rango("4.1", "6.2", "warn", "good"), "exigente": ["ramoId": "b", "ramo": "Física", "color": "#1D9E75", "necesitas": "5.2"] as O]),
         amigos: amigos([], total: 5, terminadas: true)),
    // Muestra se arma con la hora real, así que este caso se mira con la hora real.
    Caso(n: 11, titulo: "Galería (Muestra.ejemplo)", tituloAmigos: "Galería (ProveedorAmigos.muestra)", resumen: Muestra.ejemplo, amigos: ProveedorAmigos.muestra, ahora: Date()),
]
