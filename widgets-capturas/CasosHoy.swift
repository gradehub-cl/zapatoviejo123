import Foundation

let titulosHoy = [1: "Prueba mañana", 2: "Sin sesión", 3: "Sin ramos", 4: "Vacaciones", 5: "Aprobó un ramo", 6: "Clase", 7: "Nombre muy largo", 8: "Nada que decir", 9: "Vencido"]
private let frases: [Int: (String, String, String)] = [
    1: ("evaluacion", "Examen de Cálculo II", "Mañana a las 08:20. Con un 3,9 quedas aprobando el ramo."),
    4: ("vuelta", "Quedan 69 días de vacaciones", "Las clases empiezan el miércoles 3 de marzo."),
    5: ("logro", "Aprobaste Microeconomía con un 5,2", "Te quedan 4 ramos por cerrar."),
    6: ("clase", "Física a las 14:00", "Sala K201. Después te queda 1 clase."),
    7: ("necesita", "Con un 4,3 en lo que queda apruebas Introducción a la Programación y Pensamiento Computacional", "Vas 4,1, con 62% evaluado."),
    9: ("feriado", "Mañana es feriado", "Inmaculada Concepción."),
]
func resumenHoy(_ n: Int) -> Resumen? {
    if n == 2 { return nil }
    let t = { (d: Double) in Clases.instante.string(from: ahoraFija.addingTimeInterval(d)) }
    var f: [String: Any] = ["desde": t(-60)]
    if let x = frases[n] { f["tipo"] = x.0; f["titulo"] = x.1; f["detalle"] = x.2; f["enlace"] = "cl.gradehub.app://inicio" }
    let ramos: [[String: Any]] = n == 3 || n == 4 ? [] : [["id": "a", "nombre": "Cálculo II", "color": "#7F77DD", "promedio": 4.6, "nivel": "good"]]
    let o: [String: Any] = ["version": 1, "actualizado": "", "ramos": ramos, "agenda": [Any](), "hoy": ["hasta": t(n == 9 ? -1 : 86400), "frases": [f]] as [String: Any]]
    return try! JSONDecoder().decode(Resumen.self, from: JSONSerialization.data(withJSONObject: o))
}
