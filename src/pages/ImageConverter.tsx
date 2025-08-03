import { ConverterTemplate } from "@/components/ConverterTemplate";

const ImageConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Online Image Converter",
        description: "Convert your images to JPG, PNG, WEBP, and more formats with high quality.",
        inputFormat: "image",
        outputFormat: "jpg",
        category: "image",
        acceptedFileTypes: "image/*",
        maxFileSize: 50 * 1024 * 1024, // 50MB
      }}
    />
  );
};

export default ImageConverter;