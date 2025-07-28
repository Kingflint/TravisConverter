import { ToolTemplate } from "@/components/ToolTemplate";
import { Scissors } from "lucide-react";

const TrimVideo = () => {
  const config = {
    title: "Trim Video",
    description: "Trim video files to remove unwanted parts from the beginning or end.",
    inputFormat: "video",
    category: "video",
    acceptedFileTypes: "video/*",
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    icon: <Scissors className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default TrimVideo;