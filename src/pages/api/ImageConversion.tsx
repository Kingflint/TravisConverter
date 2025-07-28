import { APITemplate } from "@/components/APITemplate";
import { Image } from "lucide-react";

const ImageConversion = () => {
  const config = {
    title: "Image Conversion API",
    description: "Convert images between formats with advanced options for quality, resizing, and optimization.",
    category: "Image Conversion",
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default ImageConversion;