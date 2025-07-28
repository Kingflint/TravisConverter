import { ToolTemplate } from "@/components/ToolTemplate";
import { FlipHorizontal } from "lucide-react";

const FlipImage = () => {
  const config = {
    title: "Flip Image",
    description: "Flip images horizontally or vertically to create mirror effects or correct orientation.",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <FlipHorizontal className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default FlipImage;