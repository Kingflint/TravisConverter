import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const PngToSvg = () => {
  const config = {
    title: "PNG to SVG Converter",
    description: "Convert PNG images to SVG vector format online.",
    inputFormat: "png",
    outputFormat: "svg",
    category: "image",
    acceptedFileTypes: ".png",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default PngToSvg;