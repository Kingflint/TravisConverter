import { APITemplate } from "@/components/APITemplate";
import { Settings } from "lucide-react";

const JobBuilder = () => {
  const config = {
    title: "API Job Builder",
    description: "Interactive tool to build and test API conversion jobs with real-time preview.",
    category: "Documentation",
    icon: <Settings className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default JobBuilder;