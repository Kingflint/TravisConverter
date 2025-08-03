import { ConverterTemplate } from "@/components/ConverterTemplate";

const DocumentConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Document Converter",
        description: "Convert PDF, DOCX, EPUB and other document formats online",
        inputFormat: "document",
        outputFormat: "pdf",
        category: "document",
        acceptedFileTypes: ".pdf,.docx,.epub,.jpg,.jpeg,.heic",
        maxFileSize: 100 * 1024 * 1024, // 100MB
      }}
    />
  );
};

export default DocumentConverter;