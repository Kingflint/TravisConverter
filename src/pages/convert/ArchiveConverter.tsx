import { ConverterTemplate } from "@/components/ConverterTemplate";

const ArchiveConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Archive Converter",
        description: "Convert between different archive formats like ZIP, RAR, TAR, 7Z, and more.",
        inputFormat: "archive",
        outputFormat: "zip",
        category: "archive",
        acceptedFileTypes: ".zip,.rar,.tar,.gz,.7z,.bz2",
        maxFileSize: 500 * 1024 * 1024, // 500MB
      }}
    />
  );
};

export default ArchiveConverter;