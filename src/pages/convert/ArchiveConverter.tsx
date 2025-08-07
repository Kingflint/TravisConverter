import { ConverterTemplate } from "@/components/ConverterTemplate";
import { Archive } from "lucide-react";

const ArchiveConverter = () => {
  const config = {
    title: "Archive Converter",
    description: "Convert between different archive formats including 7Z, GZ, RAR, TAR, TARGZ, TGZ, and ZIP.",
    inputFormat: "archive",
    outputFormat: "zip",
    category: "archive",
    acceptedFileTypes: ".7z,.gz,.rar,.tar,.tar.gz,.tgz,.zip",
    maxFileSize: 1024 * 1024 * 1024, // 1GB for archives
    icon: <Archive className="w-4 h-4 mr-1" />,
    features: [
      {
        icon: "Archive",
        title: "Multiple Formats",
        description: "Support for 7Z, GZ, RAR, TAR, TARGZ, TGZ, and ZIP formats"
      },
      {
        icon: "Zap",
        title: "Fast Conversion",
        description: "Quick and efficient archive format conversion"
      },
      {
        icon: "Shield",
        title: "Secure Processing",
        description: "Your files are processed securely and deleted after conversion"
      }
    ]
  };

  return <ConverterTemplate config={config} />;
};

export default ArchiveConverter;