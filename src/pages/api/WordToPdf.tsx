import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const WordToPdf = () => {
  const config = {
    title: "WORD to PDF API",
    description: "Convert Microsoft Word documents to PDF format programmatically with layout preservation and formatting.",
    category: "WORD to PDF",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default WordToPdf;