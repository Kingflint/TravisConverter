import { APITemplate } from "@/components/APITemplate";
import { FileImage } from "lucide-react";

const PdfToJpg = () => {
  const config = {
    title: "PDF to JPG API",
    description: "Convert PDF pages to JPG images programmatically with customizable resolution and quality settings.",
    category: "PDF to JPG",
    icon: <FileImage className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default PdfToJpg;