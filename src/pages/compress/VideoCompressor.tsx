import { CompressTemplate } from "@/components/CompressTemplate";
import { Video } from "lucide-react";

const VideoCompressor = () => {
  const config = {
    title: "Video Compressor",
    description: "Compress video files to reduce file size while maintaining quality.",
    inputFormat: "video",
    category: "video",
    acceptedFileTypes: "video/*",
    maxFileSize: 2 * 1024 * 1024 * 1024, // 2GB
    icon: <Video className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default VideoCompressor;