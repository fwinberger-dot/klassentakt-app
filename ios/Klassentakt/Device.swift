import UIKit

/// iPhone oder iPad: Texte nennen das Gerät beim Namen, Grössen (Bild im Bild, Kamera-Leiste) passen sich dem kleinen Bildschirm an.
enum Dev {
    static var isPhone: Bool { UIDevice.current.userInterfaceIdiom == .phone }
    /// «iPhone» oder «iPad» (für Texte an die Lehrperson).
    static var name: String { isPhone ? "iPhone" : "iPad" }
    /// Genitiv für Texte wie «Kamera des iPhones».
    static var nameS: String { name + "s" }
}
