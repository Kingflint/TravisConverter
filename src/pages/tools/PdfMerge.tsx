import { ToolTemplate } from "@/components/ToolTemplate";
import { Merge } from "lucide-react";

const PdfMerge = () => {
  const config = {
    title: "PDF Merge",
    description: "Merge multiple PDF documents into a single file with customizable page order.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <Merge className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default PdfMerge;