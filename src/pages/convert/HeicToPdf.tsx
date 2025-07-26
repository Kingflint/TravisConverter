import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const HeicToPdf = () => {
  const config = {
    title: "HEIC to PDF Converter",
    description: "Convert HEIC images to PDF documents online.",
    inputFormat: "heic",
    outputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".heic,.heif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default HeicToPdf;