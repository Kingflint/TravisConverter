import { ConverterTemplate } from "@/components/ConverterTemplate";

const ImageConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Online Image Converter",
        description: "Convert images between BMP, EPS, GIF, ICO, JPEG, JPG, PNG, PSD, SVG, TGA, TIFF, WEBP formats with high quality.",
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