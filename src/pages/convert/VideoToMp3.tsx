import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Music } from "lucide-react";

const VideoToMp3 = () => {
  const config = {
    title: "Video to MP3 Converter",
    description: "Extract audio from video files and convert to MP3 format.",
    inputFormat: "video",
    outputFormat: "mp3",
    category: "audio",
    acceptedFileTypes: "video/*",
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default VideoToMp3;