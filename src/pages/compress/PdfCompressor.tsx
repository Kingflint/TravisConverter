import { CompressTemplate } from "@/components/CompressTemplate";
import { FileText } from "lucide-react";

const PdfCompressor = () => {
  const config = {
    title: "PDF Compressor",
    description: "Compress PDF documents to reduce file size for easier sharing and storage.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default PdfCompressor;