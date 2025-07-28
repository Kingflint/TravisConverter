import { ToolTemplate } from "@/components/ToolTemplate";
import { RotateCw } from "lucide-react";

const RotatePdf = () => {
  const config = {
    title: "Rotate PDF",
    description: "Rotate PDF pages to correct orientation and improve readability.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <RotateCw className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default RotatePdf;