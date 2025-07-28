import { ToolTemplate } from "@/components/ToolTemplate";
import { Move } from "lucide-react";

const ResizeImage = () => {
  const config = {
    title: "Resize Image",
    description: "Resize images to specific dimensions while maintaining aspect ratio or quality.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Move className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default ResizeImage;