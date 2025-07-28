import { CompressTemplate } from "@/components/CompressTemplate";
import { Image } from "lucide-react";

const JpegCompressor = () => {
  const config = {
    title: "JPEG Compressor",
    description: "Compress JPEG images to reduce file size with adjustable quality settings.",
    inputFormat: "jpeg",
    category: "image",
    acceptedFileTypes: ".jpg,.jpeg",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default JpegCompressor;