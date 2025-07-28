import { APITemplate } from "@/components/APITemplate";
import { Camera } from "lucide-react";

const WebsiteScreenshot = () => {
  const config = {
    title: "Website Screenshot API",
    description: "Capture website screenshots programmatically with customizable viewport sizes, formats, and quality settings.",
    category: "Website Screenshot",
    icon: <Camera className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default WebsiteScreenshot;