import { CompressTemplate } from "@/components/CompressTemplate";
import { Music } from "lucide-react";

const Mp3Compressor = () => {
  const config = {
    title: "MP3 Compressor",
    description: "Compress MP3 audio files to reduce file size without losing quality.",
    inputFormat: "mp3",
    category: "audio",
    acceptedFileTypes: ".mp3",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default Mp3Compressor;