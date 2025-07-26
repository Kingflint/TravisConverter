import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Video } from "lucide-react";

const MovToMp4 = () => {
  const config = {
    title: "MOV to MP4 Converter",
    description: "Convert MOV video files to MP4 format online.",
    inputFormat: "mov",
    outputFormat: "mp4",
    category: "video",
    acceptedFileTypes: ".mov",
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default MovToMp4;