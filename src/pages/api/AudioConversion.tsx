import { APITemplate } from "@/components/APITemplate";
import { Music } from "lucide-react";

const AudioConversion = () => {
  const config = {
    title: "Audio Conversion API",
    description: "Convert audio files between formats with customizable bitrate, sample rate, and quality settings.",
    category: "Audio Conversion",
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default AudioConversion;