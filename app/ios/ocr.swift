// يقرا الكلام اللي في صورة المحاكي، عشان نتأكد إن اللعبة فتحت صدق
import AppKit
import Vision

let image = NSImage(contentsOfFile: CommandLine.arguments[1])!
let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil)!
print("size \(cg.width)x\(cg.height)")
let request = VNRecognizeTextRequest()
request.recognitionLanguages = ["ar-SA", "en-US"]
request.usesLanguageCorrection = false
for orientation in [CGImagePropertyOrientation.up, .left, .right] {
    try VNImageRequestHandler(cgImage: cg, orientation: orientation).perform([request])
    let text = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
    print("text[\(orientation.rawValue)]", text.joined(separator: " | "))
}
