import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const WebpToJpg = () => {
  const config = {
    title: "WEBP to JPG Converter",
    description: "Convert WEBP images to JPG format online.",
    inputFormat: "webp",
    outputFormat: "jpg",
    category: "image",
    acceptedFileTypes: ".webp",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default WebpToJpg;