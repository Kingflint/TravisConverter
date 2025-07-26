import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Sparkles } from "lucide-react";

const GifToApng = () => {
  const config = {
    title: "GIF to APNG Converter",
    description: "Convert GIF animations to APNG format with transparency support.",
    inputFormat: "gif",
    outputFormat: "apng",
    category: "image",
    acceptedFileTypes: ".gif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Sparkles className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default GifToApng;