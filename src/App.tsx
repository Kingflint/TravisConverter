import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import VideoConverter from "./pages/VideoConverter";
import AudioConverter from "./pages/AudioConverter";
import DocumentConverter from "./pages/DocumentConverter";
import ImageConverter from "./pages/ImageConverter";
import Pricing from "./pages/Pricing";
import NotFound from "./pages/NotFound";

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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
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
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
