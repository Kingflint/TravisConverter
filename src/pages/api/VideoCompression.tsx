import { APITemplate } from "@/components/APITemplate";
import { Video } from "lucide-react";

const VideoCompression = () => {
  const config = {
    title: "Video Compression API",
    description: "Compress video files programmatically with customizable quality, bitrate, and resolution settings.",
    category: "Video Compression",
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default VideoCompression;