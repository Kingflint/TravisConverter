import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Sparkles } from "lucide-react";

const ImageToGif = () => {
  const config = {
    title: "Image to GIF Converter",
    description: "Convert multiple images to GIF animation online.",
    inputFormat: "image",
    outputFormat: "gif",
    category: "image",
    acceptedFileTypes: ".jpg,.jpeg,.png,.bmp,.tiff",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Sparkles className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default ImageToGif;