import Accelerate
import CoreGraphics
import CoreVideo
import Foundation
import ImageIO
import Vision

private struct Entry: Decodable {
    let name: String
    let label: String
}

private struct Gallery: Encodable {
    let revision = 1
    let dimension = 2048
    let clases: [String]
    let prototipos: [String: [[Float]]]
    let identificadores_foto: [String: [String]]
    let destinos: [String: String]
    let umbral: Float = 1.01
    let umbrales: [String: Float] = ["T": 0.8708294]
    let k = 3
    let vistas = 1
    let margen: Float = 0
}

private enum ExportError: Error {
    case input, crop, pixelBuffer, feature
}

private func views(_ image: CGImage) throws -> [CGImage] {
    let width = image.width
    let height = image.height
    let regions: [CGRect]
    if width > height {
        let offset = Int(Double(width) * 0.34)
        regions = [
            CGRect(x: 0, y: 0, width: Int(Double(width) * 0.66), height: height),
            CGRect(x: offset, y: 0, width: width - offset, height: height),
        ]
    } else {
        let offset = Int(Double(height) * 0.34)
        regions = [
            CGRect(x: 0, y: 0, width: width, height: Int(Double(height) * 0.66)),
            CGRect(x: 0, y: offset, width: width, height: height - offset),
        ]
    }
    return [image] + (try regions.map {
        guard let crop = image.cropping(to: $0) else { throw ExportError.crop }
        return crop
    })
}

private func bgra(_ image: CGImage) throws -> CVPixelBuffer {
    var output: CVPixelBuffer?
    let attributes: [CFString: Any] = [
        kCVPixelBufferCGImageCompatibilityKey: true,
        kCVPixelBufferCGBitmapContextCompatibilityKey: true,
    ]
    let status = CVPixelBufferCreate(
        kCFAllocatorDefault, image.width, image.height, kCVPixelFormatType_32BGRA,
        attributes as CFDictionary, &output
    )
    guard status == kCVReturnSuccess, let output else { throw ExportError.pixelBuffer }
    guard CVPixelBufferLockBaseAddress(output, []) == kCVReturnSuccess else { throw ExportError.pixelBuffer }
    defer { CVPixelBufferUnlockBaseAddress(output, []) }
    let format = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
    guard let color = CGColorSpace(name: CGColorSpace.sRGB),
          let context = CGContext(
            data: CVPixelBufferGetBaseAddress(output), width: image.width, height: image.height,
            bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(output), space: color, bitmapInfo: format
          )
    else { throw ExportError.pixelBuffer }
    context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
    return output
}

private func descriptor(_ image: CGImage) throws -> [Float] {
    let request = VNGenerateImageFeaturePrintRequest()
    request.revision = VNGenerateImageFeaturePrintRequestRevision1
    request.imageCropAndScaleOption = .centerCrop
    try VNImageRequestHandler(cvPixelBuffer: bgra(image), orientation: .up, options: [:]).perform([request])
    guard let observation = request.results?.first,
          observation.requestRevision == request.revision,
          observation.elementType == .float,
          observation.elementCount == 2048,
          observation.data.count == 2048 * MemoryLayout<Float>.size
    else { throw ExportError.feature }
    let values = observation.data.withUnsafeBytes { Array($0.bindMemory(to: Float.self)) }
    let norm = vDSP.sumOfSquares(values).squareRoot()
    guard norm.isFinite, norm > 0 else { throw ExportError.feature }
    return vDSP.divide(values, norm)
}

private func features(for url: URL) throws -> [[Float]] {
    try autoreleasepool {
        guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { throw ExportError.input }
        return try views(image).map(descriptor)
    }
}

let args = CommandLine.arguments
guard args.count == 4 else { throw ExportError.input }
let folder = URL(fileURLWithPath: args[1], isDirectory: true)
let manifest = try Data(contentsOf: URL(fileURLWithPath: args[2]))
private let entries = try JSONDecoder().decode([Entry].self, from: manifest)
var vectors = [String: [[Float]]]()
var references = [String: [String]]()
for (index, row) in entries.enumerated() {
    let values = try features(for: folder.appendingPathComponent(row.name))
    vectors[row.label, default: []].append(contentsOf: values)
    references[row.label, default: []].append(contentsOf: Array(repeating: "referencia_\(index + 1)", count: values.count))
}
let labels = vectors.keys.sorted()
let destinations = Dictionary(uniqueKeysWithValues: labels.filter { $0 != "otro" }.map { ($0, $0) })
private let gallery = Gallery(clases: labels, prototipos: vectors, identificadores_foto: references, destinos: destinations)
let encoder = JSONEncoder()
encoder.outputFormatting = [.sortedKeys]
try encoder.encode(gallery).write(to: URL(fileURLWithPath: args[3]), options: .atomic)
