// Puts frames together as an H.264 film for scripts/exploration-teaser.mjs:
//   swift exploration-teaser.swift <out.mp4> <width> <height> <fps> <frame>...
import AVFoundation
import CoreImage

let arguments = CommandLine.arguments
let out = URL(fileURLWithPath: arguments[1])
let (width, height, fps) = (Int(arguments[2])!, Int(arguments[3])!, Int32(arguments[4])!)
let frames = arguments.dropFirst(5)

try? FileManager.default.removeItem(at: out)
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(
  mediaType: .video,
  outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
      AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
      AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
      AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: 2_200_000,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      AVVideoMaxKeyFrameIntervalKey: 90,
    ],
  ])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
  assetWriterInput: input,
  sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
  ])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

// The page's colours go through as they are: any conversion shows as a jump when the film
// takes over from the still picture.
let context = CIContext(options: [
  .workingColorSpace: NSNull(), .outputColorSpace: NSNull(),
])
for (i, path) in frames.enumerated() {
  while !input.isReadyForMoreMediaData { usleep(2000) }
  let image = CIImage(
    contentsOf: URL(fileURLWithPath: path), options: [.colorSpace: NSNull()])!
  let fitted = image.applyingFilter(
    "CILanczosScaleTransform", parameters: ["inputScale": CGFloat(height) / image.extent.height])
  var buffer: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
  context.render(
    fitted, to: buffer!, bounds: CGRect(x: 0, y: 0, width: width, height: height),
    colorSpace: nil)
  adaptor.append(buffer!, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed {
  print(writer.error?.localizedDescription ?? "not written")
  exit(1)
}
