import { APITemplate } from "@/components/APITemplate";
import { Video } from "lucide-react";

const VideoConversion = () => {
  const config = {
    title: "Video Conversion API",
    description: "Convert videos between formats with advanced encoding options, resolution control, and quality settings.",
    category: "Video Conversion",
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default VideoConversion;