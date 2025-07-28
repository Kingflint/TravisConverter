import { CompressTemplate } from "@/components/CompressTemplate";
import { Image } from "lucide-react";

const ImageCompressor = () => {
  const config = {
    title: "Image Compressor",
    description: "Compress images to reduce file size while maintaining visual quality.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default ImageCompressor;