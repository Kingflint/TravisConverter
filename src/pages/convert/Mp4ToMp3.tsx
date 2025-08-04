import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Music } from "lucide-react";

const Mp4ToMp3 = () => {
  const config = {
    title: "MP4 to MP3 Converter",
    description: "Convert MP4 video files to MP3 audio format online.",
    inputFormat: "mp4",
    outputFormat: "mp3",
    category: "video",  // Fixed: Should be "video" since we accept MP4 video files as input
    acceptedFileTypes: ".mp4",
    maxFileSize: 500 * 1024 * 1024, // 500MB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default Mp4ToMp3;