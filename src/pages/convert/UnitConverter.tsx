import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Calculator } from "lucide-react";

const UnitConverter = () => {
  const config = {
    title: "Unit Converter",
    description: "Convert between different units of measurement online.",
    inputFormat: "unit",
    outputFormat: "unit",
    category: "document",
    acceptedFileTypes: "*",
    maxFileSize: 1 * 1024 * 1024, // 1MB
    icon: <Calculator className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default UnitConverter;