import { ToolTemplate } from "@/components/ToolTemplate";
import { ZoomIn } from "lucide-react";

const ImageEnlarger = () => {
  const config = {
    title: "Image Enlarger",
    description: "Enlarge images using AI upscaling to increase resolution without losing quality.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <ZoomIn className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default ImageEnlarger;