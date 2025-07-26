import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Music } from "lucide-react";

const Mp3Converter = () => {
  const config = {
    title: "MP3 Converter",
    description: "Convert audio files to MP3 format online, free and fast.",
    inputFormat: "audio",
    outputFormat: "mp3",
    category: "audio",
    acceptedFileTypes: "audio/*",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <Music className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default Mp3Converter;