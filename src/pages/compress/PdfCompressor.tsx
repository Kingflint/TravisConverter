import { CompressTemplate } from "@/components/CompressTemplate";
import { FileText } from "lucide-react";

const PdfCompressor = () => {
  const config = {
    title: "PDF Compressor",
    description: "Our PDF compressor reduces file size while maintaining document quality. It optimizes images within PDFs, removes unnecessary metadata, and applies various compression techniques to achieve significant size reduction. You can also convert PDF pages to grayscale for additional compression.",
    inputFormat: "pdf",
    category: "document",
    acceptedFileTypes: ".pdf",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default PdfCompressor;