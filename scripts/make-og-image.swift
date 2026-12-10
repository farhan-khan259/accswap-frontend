import AppKit

let size = NSSize(width: 1200, height: 630)
let image = NSImage(size: size)
image.lockFocus()
NSColor(calibratedRed: 0.035, green: 0.055, blue: 0.11, alpha: 1).setFill()
NSRect(origin: .zero, size: size).fill()
NSColor(calibratedRed: 0.08, green: 0.15, blue: 0.30, alpha: 1).setFill()
NSBezierPath(ovalIn: NSRect(x: 795, y: -200, width: 700, height: 920)).fill()
let white = NSColor.white
let muted = NSColor(calibratedRed: 0.72, green: 0.80, blue: 0.94, alpha: 1)
func draw(_ text: String, _ x: CGFloat, _ y: CGFloat, _ font: NSFont, _ color: NSColor) {
    (text as NSString).draw(at: NSPoint(x: x, y: y), withAttributes: [.font: font, .foregroundColor: color])
}
let logo = NSImage(contentsOfFile: "public/images/accswap-icon.png")!
logo.draw(in: NSRect(x: 72, y: 498, width: 68, height: 68))
draw("AccSwap", 158, 502, .boldSystemFont(ofSize: 48), white)
draw("The creator account", 72, 354, .boldSystemFont(ofSize: 62), white)
draw("marketplace.", 72, 276, .boldSystemFont(ofSize: 62), white)
draw("Buy and sell with escrow protection.", 74, 205, .systemFont(ofSize: 29), muted)
draw("YOUTUBE  ·  INSTAGRAM  ·  TIKTOK  ·  FACEBOOK", 74, 105, .boldSystemFont(ofSize: 17), muted)
let shield = NSBezierPath(roundedRect: NSRect(x: 900, y: 250, width: 180, height: 180), xRadius: 42, yRadius: 42)
NSColor(calibratedRed: 0.13, green: 0.36, blue: 0.91, alpha: 1).setFill()
shield.fill()
draw("✓", 942, 274, .boldSystemFont(ofSize: 105), white)
image.unlockFocus()
let bitmap = NSBitmapImageRep(data: image.tiffRepresentation!)!
let png = bitmap.representation(using: .png, properties: [:])!
try png.write(to: URL(fileURLWithPath: "public/og-image.png"))
let resize = Process()
resize.executableURL = URL(fileURLWithPath: "/usr/bin/sips")
resize.arguments = ["-z", "630", "1200", "public/og-image.png"]
try resize.run()
resize.waitUntilExit()
if resize.terminationStatus != 0 { fatalError("Unable to resize social preview") }
