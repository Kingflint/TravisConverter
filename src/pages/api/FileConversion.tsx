import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const FileConversion = () => {
  const config = {
    title: "File Conversion API",
    description: "Universal file conversion API supporting hundreds of file formats and types.",
    category: "File Conversion",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default FileConversion;