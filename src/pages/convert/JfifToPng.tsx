import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Image } from "lucide-react";

const JfifToPng = () => {
  const config = {
    title: "JFIF to PNG Converter",
    description: "Convert JFIF image files to PNG format online.",
    inputFormat: "jfif",
    outputFormat: "png",
    category: "image",
    acceptedFileTypes: ".jfif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default JfifToPng;