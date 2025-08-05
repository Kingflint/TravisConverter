import { ConverterTemplate } from "@/components/ConverterTemplate";

const GifToApng = () => { 
  const config = {
    title: "GIF to APNG Converter",
    description: "Convert GIF animations to APNG format with enhanced transparency support and better compression.",
    inputFormat: "gif",
    outputFormat: "apng",
    category: "image",
    acceptedFileTypes: ".gif",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    features: [
      {
        icon: "Zap",
        title: "Easy to Use",
        description: "Simply upload your GIF files and click convert. We take care of the rest!"
      },
      {
        icon: "FileImage",
        title: "Best Quality",
        description: "Convert to APNG with enhanced transparency support and better compression"
      },
      {
        icon: "Shield",
        title: "Free & Secure",
        description: "Our GIF to APNG converter is free and works on any web browser"
      }
    ]
  };

  return <ConverterTemplate config={config} />;
};

export default GifToApng;