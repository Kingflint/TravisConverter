import { CompressTemplate } from "@/components/CompressTemplate";
import { Music } from "lucide-react";

const Mp3Compressor = () => {
  const config = {
    title: "MP3 Compressor",
    description: "Compress MP3 files to reduce file size while maintaining quality.",
    inputFormat: "audio",
    category: "audio",
    acceptedFileTypes: ".mp3",
    maxFileSize: 1 * 1024 * 1024 * 1024, // 1GB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default Mp3Compressor;