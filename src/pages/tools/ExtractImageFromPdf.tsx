import { ToolTemplate } from "@/components/ToolTemplate";
import { ImageIcon } from "lucide-react";

const ExtractImageFromPdf = () => {
  const config = {
    title: "Extract Image from PDF",
    description: "Extract all images from PDF documents and save them as separate image files.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <ImageIcon className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default ExtractImageFromPdf;