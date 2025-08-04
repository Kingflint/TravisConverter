import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const SvgToPng = () => {
  const config = {
    title: "SVG to PNG Converter",
    description: "Convert SVG vector graphics to PNG raster images online.",
    inputFormat: "svg",
    outputFormat: "png",
    category: "image",
    acceptedFileTypes: ".svg",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default SvgToPng; 