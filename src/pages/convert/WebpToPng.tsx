import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const WebpToPng = () => {
  const config = {
    title: "WEBP to PNG Converter",
    description: "Convert WEBP images to PNG format online with transparency support.",
    inputFormat: "webp",
    outputFormat: "png",
    category: "image",
    acceptedFileTypes: ".webp",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default WebpToPng;