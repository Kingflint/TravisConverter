import { CompressTemplate } from "@/components/CompressTemplate";
import { Sparkles } from "lucide-react";

const GifCompressor = () => {
  const config = {
    title: "GIF Compressor",
    description: "Compress GIF animations to reduce file size while maintaining animation quality.",
    inputFormat: "gif",
    category: "image",
    acceptedFileTypes: ".gif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Sparkles className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default GifCompressor;