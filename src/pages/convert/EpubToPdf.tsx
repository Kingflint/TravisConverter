import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const EpubToPdf = () => {
  const config = {
    title: "EPUB to PDF Converter",
    description: "Convert EPUB ebook files to PDF format online.",
    inputFormat: "epub",
    outputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".epub",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default EpubToPdf;