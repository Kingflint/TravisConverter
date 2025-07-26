import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const HeicToJpg = () => {
  const config = {
    title: "HEIC to JPG Converter",
    description: "Convert HEIC images from iPhone to JPG format online.",
    inputFormat: "heic",
    outputFormat: "jpg",
    category: "image",
    acceptedFileTypes: ".heic,.heif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default HeicToJpg;