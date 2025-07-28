import { ToolTemplate } from "@/components/ToolTemplate";
import { Sparkles } from "lucide-react";

const GifMaker = () => {
  const config = {
    title: "GIF Maker",
    description: "Create animated GIFs from videos or image sequences with customizable settings.",
    inputFormat: "video",
    category: "image",
    acceptedFileTypes: "video/*,image/*",
    maxFileSize: 500 * 1024 * 1024, // 500MB
    icon: <Sparkles className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default GifMaker;