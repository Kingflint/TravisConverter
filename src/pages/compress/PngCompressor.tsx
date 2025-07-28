import { CompressTemplate } from "@/components/CompressTemplate";
import { Image } from "lucide-react";

const PngCompressor = () => {
  const config = {
    title: "PNG Compressor",
    description: "Compress PNG images to reduce file size while preserving transparency.",
    inputFormat: "png",
    category: "image",
    acceptedFileTypes: ".png",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default PngCompressor;