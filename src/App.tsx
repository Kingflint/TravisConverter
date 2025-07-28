import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import Index from "./pages/Index";
import VideoConverter from "./pages/VideoConverter";
import AudioConverter from "./pages/AudioConverter";
import DocumentConverter from "./pages/DocumentConverter";
import ImageConverter from "./pages/ImageConverter";
import Pricing from "./pages/Pricing";
import NotFound from "./pages/NotFound";
import { Auth } from "./pages/Auth";

// Video/Audio Converters
import VideoToGif from "./pages/convert/VideoToGif";
import Mp4ToGif from "./pages/convert/Mp4ToGif";
import Mp3Converter from "./pages/convert/Mp3Converter";
import Mp4ToMp3 from "./pages/convert/Mp4ToMp3";
import VideoToMp3 from "./pages/convert/VideoToMp3";
import Mp4Converter from "./pages/convert/Mp4Converter";
import MovToMp4 from "./pages/convert/MovToMp4";
import Mp3ToOgg from "./pages/convert/Mp3ToOgg";
import WebmToGif from "./pages/convert/WebmToGif";
import GifToMp4 from "./pages/convert/GifToMp4";

// Image Converters
import WebpToPng from "./pages/convert/WebpToPng";
import JfifToPng from "./pages/convert/JfifToPng";
import PngToSvg from "./pages/convert/PngToSvg";
import HeicToJpg from "./pages/convert/HeicToJpg";
import HeicToPng from "./pages/convert/HeicToPng";
import WebpToJpg from "./pages/convert/WebpToJpg";
import SvgConverter from "./pages/convert/SvgConverter";
import PngToJpg from "./pages/convert/PngToJpg";
import ApngToGif from "./pages/convert/ApngToGif";
import GifToApng from "./pages/convert/GifToApng";
import ImageToGif from "./pages/convert/ImageToGif";

// Document Converters
import PdfConverter from "./pages/convert/PdfConverter";
import EbookConverter from "./pages/convert/EbookConverter";
import PdfToWord from "./pages/convert/PdfToWord";
import PdfToJpg from "./pages/convert/PdfToJpg";
import PdfToEpub from "./pages/convert/PdfToEpub";
import EpubToPdf from "./pages/convert/EpubToPdf";
import HeicToPdf from "./pages/convert/HeicToPdf";
import DocxToPdf from "./pages/convert/DocxToPdf";
import JpgToPdf from "./pages/convert/JpgToPdf";

// Other Converters
import UnitConverter from "./pages/convert/UnitConverter";
import TimeConverter from "./pages/convert/TimeConverter";
import ArchiveConverter from "./pages/convert/ArchiveConverter";

// Compress Pages
import VideoCompressor from "./pages/compress/VideoCompressor";
import Mp3Compressor from "./pages/compress/Mp3Compressor";
import WavCompressor from "./pages/compress/WavCompressor";
import ImageCompressor from "./pages/compress/ImageCompressor";
import JpegCompressor from "./pages/compress/JpegCompressor";
import PngCompressor from "./pages/compress/PngCompressor";
import PdfCompressor from "./pages/compress/PdfCompressor";
import GifCompressor from "./pages/compress/GifCompressor";

// Tools Pages
import CropVideo from "./pages/tools/CropVideo";
import TrimVideo from "./pages/tools/TrimVideo";
import GifMaker from "./pages/tools/GifMaker";
import ResizeImage from "./pages/tools/ResizeImage";
import CropImage from "./pages/tools/CropImage";
import ColorPicker from "./pages/tools/ColorPicker";
import RotateImage from "./pages/tools/RotateImage";
import FlipImage from "./pages/tools/FlipImage";
import ImageEnlarger from "./pages/tools/ImageEnlarger";
import PdfMerge from "./pages/tools/PdfMerge";
import PdfSplit from "./pages/tools/PdfSplit";
import FlattenPdf from "./pages/tools/FlattenPdf";
import UnlockPdf from "./pages/tools/UnlockPdf";
import RotatePdf from "./pages/tools/RotatePdf";
import ExtractImageFromPdf from "./pages/tools/ExtractImageFromPdf";

// API Pages
import JobBuilder from "./pages/api/JobBuilder";
import Documentation from "./pages/api/Documentation";
import FileConversion from "./pages/api/FileConversion";
import ImageConversion from "./pages/api/ImageConversion";
import AudioConversion from "./pages/api/AudioConversion";
import DocumentConversion from "./pages/api/DocumentConversion";
import PdfConversion from "./pages/api/PdfConversion";
import Mp4Conversion from "./pages/api/Mp4Conversion";
import VideoConversion from "./pages/api/VideoConversion";
import ApiJpgToPdf from "./pages/api/JpgToPdf";
import ApiVideoToMp3 from "./pages/api/VideoToMp3";
import ApiHeicToJpg from "./pages/api/HeicToJpg";
import ApiPdfToJpg from "./pages/api/PdfToJpg";
import ApiWebpToPng from "./pages/api/WebpToPng";
import ApiPdfToWord from "./pages/api/PdfToWord";
import ApiMp4ToMp3 from "./pages/api/Mp4ToMp3";
import ApiWebpToJpg from "./pages/api/WebpToJpg";
import WordToPdf from "./pages/api/WordToPdf";
import HtmlToPdf from "./pages/api/HtmlToPdf";
import WebsiteScreenshot from "./pages/api/WebsiteScreenshot";
import VideoCompression from "./pages/api/VideoCompression";
import CompressPdf from "./pages/api/CompressPdf";
import ImageCompression from "./pages/api/ImageCompression";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/video-converter" element={<VideoConverter />} />
            <Route path="/audio-converter" element={<AudioConverter />} />
            <Route path="/image-converter" element={<ImageConverter />} />
            <Route path="/document-converter" element={<DocumentConverter />} />
            <Route path="/pricing" element={<Pricing />} />
          
          {/* Convert Routes */}
          <Route path="/convert/mp3-converter" element={<Mp3Converter />} />
          <Route path="/convert/mp4-to-mp3" element={<Mp4ToMp3 />} />
          <Route path="/convert/video-to-mp3" element={<VideoToMp3 />} />
          <Route path="/convert/mp4-converter" element={<Mp4Converter />} />
          <Route path="/convert/mov-to-mp4" element={<MovToMp4 />} />
          <Route path="/convert/mp3-to-ogg" element={<Mp3ToOgg />} />
          
          <Route path="/convert/webp-to-png" element={<WebpToPng />} />
          <Route path="/convert/jfif-to-png" element={<JfifToPng />} />
          <Route path="/convert/png-to-svg" element={<PngToSvg />} />
          <Route path="/convert/heic-to-jpg" element={<HeicToJpg />} />
          <Route path="/convert/heic-to-png" element={<HeicToPng />} />
          <Route path="/convert/webp-to-jpg" element={<WebpToJpg />} />
          <Route path="/convert/svg-converter" element={<SvgConverter />} />
          <Route path="/convert/png-to-jpg" element={<PngToJpg />} />
          
          <Route path="/convert/pdf-converter" element={<PdfConverter />} />
          <Route path="/convert/ebook-converter" element={<EbookConverter />} />
          <Route path="/convert/pdf-to-word" element={<PdfToWord />} />
          <Route path="/convert/pdf-to-jpg" element={<PdfToJpg />} />
          <Route path="/convert/pdf-to-epub" element={<PdfToEpub />} />
          <Route path="/convert/epub-to-pdf" element={<EpubToPdf />} />
          <Route path="/convert/heic-to-pdf" element={<HeicToPdf />} />
          <Route path="/convert/docx-to-pdf" element={<DocxToPdf />} />
          <Route path="/convert/jpg-to-pdf" element={<JpgToPdf />} />
          
          <Route path="/convert/video-to-gif" element={<VideoToGif />} />
          <Route path="/convert/mp4-to-gif" element={<Mp4ToGif />} />
          <Route path="/convert/webm-to-gif" element={<WebmToGif />} />
          <Route path="/convert/apng-to-gif" element={<ApngToGif />} />
          <Route path="/convert/gif-to-mp4" element={<GifToMp4 />} />
          <Route path="/convert/gif-to-apng" element={<GifToApng />} />
          <Route path="/convert/image-to-gif" element={<ImageToGif />} />
          
          <Route path="/convert/unit-converter" element={<UnitConverter />} />
          <Route path="/convert/time-converter" element={<TimeConverter />} />
          <Route path="/convert/archive-converter" element={<ArchiveConverter />} />
          
          {/* Compress Routes */}
          <Route path="/compress/video-compressor" element={<VideoCompressor />} />
          <Route path="/compress/mp3-compressor" element={<Mp3Compressor />} />
          <Route path="/compress/wav-compressor" element={<WavCompressor />} />
          <Route path="/compress/image-compressor" element={<ImageCompressor />} />
          <Route path="/compress/jpeg-compressor" element={<JpegCompressor />} />
          <Route path="/compress/png-compressor" element={<PngCompressor />} />
          <Route path="/compress/pdf-compressor" element={<PdfCompressor />} />
          <Route path="/compress/gif-compressor" element={<GifCompressor />} />
          
          {/* Tools Routes */}
          <Route path="/tools/crop-video" element={<CropVideo />} />
          <Route path="/tools/trim-video" element={<TrimVideo />} />
          <Route path="/tools/gif-maker" element={<GifMaker />} />
          <Route path="/tools/resize-image" element={<ResizeImage />} />
          <Route path="/tools/crop-image" element={<CropImage />} />
          <Route path="/tools/color-picker" element={<ColorPicker />} />
          <Route path="/tools/rotate-image" element={<RotateImage />} />
          <Route path="/tools/flip-image" element={<FlipImage />} />
          <Route path="/tools/image-enlarger" element={<ImageEnlarger />} />
          <Route path="/tools/pdf-merge" element={<PdfMerge />} />
          <Route path="/tools/pdf-split" element={<PdfSplit />} />
          <Route path="/tools/flatten-pdf" element={<FlattenPdf />} />
          <Route path="/tools/unlock-pdf" element={<UnlockPdf />} />
          <Route path="/tools/rotate-pdf" element={<RotatePdf />} />
          <Route path="/tools/extract-image-from-pdf" element={<ExtractImageFromPdf />} />
          
          {/* API Routes */}
          <Route path="/api/job-builder" element={<JobBuilder />} />
          <Route path="/api/documentation" element={<Documentation />} />
          <Route path="/api/file-conversion" element={<FileConversion />} />
          <Route path="/api/image-conversion" element={<ImageConversion />} />
          <Route path="/api/audio-conversion" element={<AudioConversion />} />
          <Route path="/api/document-conversion" element={<DocumentConversion />} />
          <Route path="/api/pdf-conversion" element={<PdfConversion />} />
          <Route path="/api/mp4-conversion" element={<Mp4Conversion />} />
          <Route path="/api/video-conversion" element={<VideoConversion />} />
          <Route path="/api/jpg-to-pdf" element={<ApiJpgToPdf />} />
          <Route path="/api/video-to-mp3" element={<ApiVideoToMp3 />} />
          <Route path="/api/heic-to-jpg" element={<ApiHeicToJpg />} />
          <Route path="/api/pdf-to-jpg" element={<ApiPdfToJpg />} />
          <Route path="/api/webp-to-png" element={<ApiWebpToPng />} />
          <Route path="/api/pdf-to-word" element={<ApiPdfToWord />} />
          <Route path="/api/mp4-to-mp3" element={<ApiMp4ToMp3 />} />
          <Route path="/api/webp-to-jpg" element={<ApiWebpToJpg />} />
          <Route path="/api/word-to-pdf" element={<WordToPdf />} />
          <Route path="/api/html-to-pdf" element={<HtmlToPdf />} />
          <Route path="/api/website-screenshot" element={<WebsiteScreenshot />} />
          <Route path="/api/video-compression" element={<VideoCompression />} />
          <Route path="/api/compress-pdf" element={<CompressPdf />} />
          <Route path="/api/image-compression" element={<ImageCompression />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
