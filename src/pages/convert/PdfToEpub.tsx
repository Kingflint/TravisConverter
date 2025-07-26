import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const PdfToEpub = () => {
  const config = {
    title: "PDF to EPUB Converter",
    description: "Convert PDF documents to EPUB ebook format online.",
    inputFormat: "pdf",
    outputFormat: "epub",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default PdfToEpub;