import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Video } from "lucide-react";

const Mp4Converter = () => {
  const config = {
    title: "MP4 Converter",
    description: "Convert video files to MP4 format online with high quality.",
    inputFormat: "video",
    outputFormat: "mp4",
    category: "video",
    acceptedFileTypes: "video/*",
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default Mp4Converter;