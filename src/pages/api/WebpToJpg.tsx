import { APITemplate } from "@/components/APITemplate";
import { Image } from "lucide-react";

const WebpToJpg = () => {
  const config = {
    title: "WEBP to JPG API",
    description: "Convert WEBP images to JPG format programmatically with quality control and batch processing support.",
    category: "WEBP to JPG",
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default WebpToJpg;