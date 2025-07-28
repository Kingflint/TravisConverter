import { APITemplate } from "@/components/APITemplate";
import { Music } from "lucide-react";

const VideoToMp3 = () => {
  const config = {
    title: "Video to MP3 API",
    description: "Extract audio from video files and convert to MP3 format with customizable audio quality settings.",
    category: "Video to MP3",
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default VideoToMp3;