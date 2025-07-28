import { ToolTemplate } from "@/components/ToolTemplate";
import { Crop } from "lucide-react";

const CropImage = () => {
  const config = {
    title: "Crop Image",
    description: "Crop images to remove unwanted areas and focus on the important content.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Crop className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default CropImage;