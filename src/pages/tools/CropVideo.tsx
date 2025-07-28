import { ToolTemplate } from "@/components/ToolTemplate";
import { Scissors } from "lucide-react";

const CropVideo = () => {
  const config = {
    title: "Crop Video",
    description: "Crop video files to remove unwanted areas and focus on the important content.",
    inputFormat: "video",
    category: "video",
    acceptedFileTypes: "video/*",
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    icon: <Scissors className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default CropVideo;