import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const HeicToPng = () => {
  const config = {
    title: "HEIC to PNG Converter",
    description: "Convert HEIC images from iPhone to PNG format online.",
    inputFormat: "heic",
    outputFormat: "png",
    category: "image",
    acceptedFileTypes: ".heic,.heif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default HeicToPng;