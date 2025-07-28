import { CompressTemplate } from "@/components/CompressTemplate";
import { Music } from "lucide-react";

const WavCompressor = () => {
  const config = {
    title: "WAV Compressor",
    description: "Compress WAV audio files to reduce file size and save storage space.",
    inputFormat: "wav",
    category: "audio",
    acceptedFileTypes: ".wav",
    maxFileSize: 200 * 1024 * 1024, // 200MB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default WavCompressor;