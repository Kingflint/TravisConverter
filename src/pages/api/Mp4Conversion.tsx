import { APITemplate } from "@/components/APITemplate";
import { Video } from "lucide-react";

const Mp4Conversion = () => {
  const config = {
    title: "MP4 Conversion API",
    description: "Convert videos to and from MP4 format with customizable encoding, resolution, and compression settings.",
    category: "MP4 Conversion",
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default Mp4Conversion;