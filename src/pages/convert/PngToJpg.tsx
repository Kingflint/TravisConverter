import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const PngToJpg = () => {
  const config = {
    title: "PNG to JPG Converter",
    description: "Convert PNG images to JPG format online. Reduce file size while maintaining quality.",
    inputFormat: "png",
    outputFormat: "jpg",
    category: "image",
    acceptedFileTypes: ".png",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default PngToJpg;