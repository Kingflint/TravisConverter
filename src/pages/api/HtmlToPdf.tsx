import { APITemplate } from "@/components/APITemplate";
import { Code } from "lucide-react";

const HtmlToPdf = () => {
  const config = {
    title: "HTML to PDF API",
    description: "Convert HTML content to PDF documents programmatically with CSS styling and responsive design support.",
    category: "HTML to PDF",
    icon: <Code className="w-4 h-4 mr-1" />
  };

  return <APITemplate config={config} />;
};

export default HtmlToPdf;