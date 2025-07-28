import { ToolTemplate } from "@/components/ToolTemplate";
import { RotateCw } from "lucide-react";

const RotateImage = () => {
  const config = {
    title: "Rotate Image",
    description: "Rotate images by any angle to correct orientation or create artistic effects.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <RotateCw className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default RotateImage;