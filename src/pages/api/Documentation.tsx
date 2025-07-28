import { APITemplate } from "@/components/APITemplate";
import { BookOpen } from "lucide-react";

const Documentation = () => {
  const config = {
    title: "API Documentation",
    description: "Complete documentation for FreeConvert API with examples and code samples.",
    category: "Documentation",
    icon: <BookOpen className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default Documentation;