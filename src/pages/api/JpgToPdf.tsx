import { APITemplate } from "@/components/APITemplate";
import { FileImage } from "lucide-react";

const JpgToPdf = () => {
  const config = {
    title: "JPG to PDF API",
    description: "Convert JPG images to PDF documents programmatically with customizable page sizes and layouts.",
    category: "JPG to PDF",
    icon: <FileImage className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default JpgToPdf;