import { ConverterTemplate } from "@/components/ConverterTemplate";
import { FileText } from "lucide-react";

const EbookConverter = () => {
  const config = {
    title: "Ebook Converter",
    description: "Convert ebook files between various formats online.",
    inputFormat: "ebook",
    outputFormat: "epub",
    category: "document",
    acceptedFileTypes: ".epub,.mobi,.azw,.azw3,.fb2",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default EbookConverter;