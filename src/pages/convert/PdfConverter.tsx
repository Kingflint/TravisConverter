import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const PdfConverter = () => {
  const config = {
    title: "PDF Converter",
    description: "Convert PDF documents to various formats online.",
    inputFormat: "pdf",
    outputFormat: "docx",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default PdfConverter;