import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const DocxToPdf = () => {
  const config = {
    title: "DOCX to PDF Converter",
    description: "Convert Word DOCX documents to PDF format online.",
    inputFormat: "docx",
    outputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".docx",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default DocxToPdf;