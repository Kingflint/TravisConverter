import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const JpgToPdf = () => {
  const config = {
    title: "JPG to PDF Converter",
    description: "Convert JPG images to PDF documents online.",
    inputFormat: "jpg",
    outputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".jpg,.jpeg",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default JpgToPdf;