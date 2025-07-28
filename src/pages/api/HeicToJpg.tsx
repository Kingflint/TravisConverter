import { APITemplate } from "@/components/APITemplate";
import { Image } from "lucide-react";

const HeicToJpg = () => {
  const config = {
    title: "HEIC to JPG API",
    description: "Convert HEIC images to JPG format programmatically with quality control and batch processing.",
    category: "HEIC to JPG",
    icon: <Image className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default HeicToJpg;