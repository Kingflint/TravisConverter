import { CompressTemplate } from "@/components/CompressTemplate";
import { Image } from "lucide-react";

const PngCompressor = () => {
  const config = {
    title: "PNG Compressor",
    description: "Our PNG compressor converts 32-bit truecolor PNGs with alpha channel to palette PNG (8-bit indexed color image). This stripping of colors by combining similar colors, while lossy, is often not noticeable to the human eye. We also strip image metadata to further reduce PNG file size. Additionally, you can also resize your PNGs to further reduce their file size.",
    inputFormat: "png",
    category: "image",
    acceptedFileTypes: ".png",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default PngCompressor;