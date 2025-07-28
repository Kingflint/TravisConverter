import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const PdfToWord = () => {
  const config = {
    title: "PDF to WORD API",
    description: "Convert PDF documents to Microsoft Word format programmatically with OCR and layout preservation.",
    category: "PDF to WORD",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default PdfToWord;