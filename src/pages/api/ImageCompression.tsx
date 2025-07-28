import { APITemplate } from "@/components/APITemplate";
import { Image } from "lucide-react";

const ImageCompression = () => {
  const config = {
    title: "Image Compression API",
    description: "Compress images programmatically with advanced algorithms to reduce file size while preserving visual quality.",
    category: "Image Compression",
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default ImageCompression;