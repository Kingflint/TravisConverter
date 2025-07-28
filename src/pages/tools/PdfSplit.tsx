import { ToolTemplate } from "@/components/ToolTemplate";
import { Split } from "lucide-react";

const PdfSplit = () => {
  const config = {
    title: "PDF Split",
    description: "Split PDF documents into multiple files by page ranges or extract specific pages.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <Split className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default PdfSplit;