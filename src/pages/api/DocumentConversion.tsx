import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const DocumentConversion = () => {
  const config = {
    title: "Document Conversion API",
    description: "Convert documents between formats including PDF, Word, Excel, PowerPoint, and more.",
    category: "Document Conversion",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default DocumentConversion;