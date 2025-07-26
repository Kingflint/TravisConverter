import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Music } from "lucide-react";

const Mp3ToOgg = () => {
  const config = {
    title: "MP3 to OGG Converter",
    description: "Convert MP3 audio files to OGG format online.",
    inputFormat: "mp3",
    outputFormat: "ogg",
    category: "audio",
    acceptedFileTypes: ".mp3",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default Mp3ToOgg;