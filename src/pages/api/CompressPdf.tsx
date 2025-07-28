import { APITemplate } from "@/components/APITemplate";
import { FileText } from "lucide-react";

const CompressPdf = () => {
  const config = {
    title: "Compress PDF API",
    description: "Compress PDF documents programmatically to reduce file size while maintaining quality and readability.",
    category: "Compress PDF",
    icon: <FileText className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default CompressPdf;