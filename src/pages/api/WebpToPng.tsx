import { APITemplate } from "@/components/APITemplate";
import { Image } from "lucide-react";

const WebpToPng = () => {
  const config = {
    title: "WEBP to PNG API",
    description: "Convert WEBP images to PNG format programmatically with transparency preservation and quality control.",
    category: "WEBP to PNG",
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default WebpToPng;