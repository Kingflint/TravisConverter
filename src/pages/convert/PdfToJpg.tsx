import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const PdfToJpg = () => {
  const config = {
    title: "PDF to JPG Converter",
    description: "Convert PDF pages to JPG images online.",
    inputFormat: "pdf",
    outputFormat: "jpg",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default PdfToJpg;