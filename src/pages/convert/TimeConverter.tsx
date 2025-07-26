import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Clock } from "lucide-react";

const TimeConverter = () => {
  const config = {
    title: "Time Converter",
    description: "Convert between different time zones and formats online.",
    inputFormat: "time",
    outputFormat: "time",
    category: "document",
    acceptedFileTypes: "*",
    maxFileSize: 1 * 1024 * 1024, // 1MB
    icon: <Clock className="w-4 h-4 mr-1" />
  };

  return <ConverterTemplate config={config} />;
};

export default TimeConverter;