import { APITemplate } from "@/components/APITemplate";
import { Music } from "lucide-react";

const Mp4ToMp3 = () => {
  const config = {
    title: "MP4 to MP3 API",
    description: "Convert MP4 video files to MP3 audio format programmatically with customizable bitrate and quality.",
    category: "MP4 to MP3",
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default Mp4ToMp3;