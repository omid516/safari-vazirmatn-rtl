import AppKit
import Foundation

let arguments = CommandLine.arguments
guard arguments.count == 2 else {
    fputs("Usage: swift generate-icons.swift <output-directory>\n", stderr)
    exit(2)
}

let outputDirectory = URL(fileURLWithPath: arguments[1], isDirectory: true)
try FileManager.default.createDirectory(at: outputDirectory, withIntermediateDirectories: true)

for size in [16, 32, 48, 96, 128, 256, 512] {
    guard let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: size,
        pixelsHigh: size,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else {
        throw NSError(domain: "IconGenerator", code: 1)
    }

    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)

    let canvas = NSRect(x: 0, y: 0, width: size, height: size)
    NSColor.clear.setFill()
    canvas.fill()

    let inset = CGFloat(size) * 0.06
    let radius = CGFloat(size) * 0.23
    let background = NSBezierPath(
        roundedRect: canvas.insetBy(dx: inset, dy: inset),
        xRadius: radius,
        yRadius: radius
    )
    let gradient = NSGradient(
        starting: NSColor(calibratedRed: 0.28, green: 0.18, blue: 0.82, alpha: 1),
        ending: NSColor(calibratedRed: 0.60, green: 0.35, blue: 0.96, alpha: 1)
    )
    gradient?.draw(in: background, angle: -45)

    let paragraph = NSMutableParagraphStyle()
    paragraph.alignment = .center
    let fontSize = CGFloat(size) * 0.58
    let attributes: [NSAttributedString.Key: Any] = [
        .font: NSFont.systemFont(ofSize: fontSize, weight: .semibold),
        .foregroundColor: NSColor.white,
        .paragraphStyle: paragraph
    ]
    let symbol = NSAttributedString(string: "و", attributes: attributes)
    let symbolSize = symbol.size()
    symbol.draw(in: NSRect(
        x: 0,
        y: (CGFloat(size) - symbolSize.height) / 2 + CGFloat(size) * 0.03,
        width: CGFloat(size),
        height: symbolSize.height
    ))

    NSGraphicsContext.restoreGraphicsState()

    guard let png = bitmap.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "IconGenerator", code: 2)
    }
    try png.write(to: outputDirectory.appendingPathComponent("icon-\(size).png"))
}

print("Generated Safari extension icons in \(outputDirectory.path)")
