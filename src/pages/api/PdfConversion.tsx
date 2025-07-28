import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const PdfConversion = () => {
  const config = {
    title: "PDF Conversion API",
    description: "Specialized PDF conversion API for converting to and from PDF format with advanced options.",
    category: "PDF Conversion",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default PdfConversion;