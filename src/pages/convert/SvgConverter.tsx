import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const SvgConverter = () => {
  const config = {
    title: "SVG Converter",
    description: "Convert SVG images to various formats online.",
    inputFormat: "svg",
    outputFormat: "png",
    category: "image",
    acceptedFileTypes: ".svg",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default SvgConverter;