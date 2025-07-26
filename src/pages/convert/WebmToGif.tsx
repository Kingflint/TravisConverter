import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Sparkles } from "lucide-react";

const WebmToGif = () => {
  const config = {
    title: "WEBM to GIF Converter",
    description: "Convert WEBM videos to GIF animations online.",
    inputFormat: "webm",
    outputFormat: "gif",
    category: "video",
    acceptedFileTypes: ".webm",
    maxFileSize: 500 * 1024 * 1024, // 500MB
    icon: <Sparkles className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default WebmToGif;