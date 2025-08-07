import { CompressTemplate } from "@/components/CompressTemplate";
import { FileImage } from "lucide-react";

const GifCompressor = () => {
  const config = {
    title: "GIF Compressor",
    description: "Our GIF compressor reduces file size while maintaining animation quality. It optimizes frames, reduces colors, removes duplicates, and applies advanced compression techniques to achieve significant size reduction. You can drop frames, optimize transparency, and fine-tune color palettes for maximum compression.",
    inputFormat: "gif",
    category: "image",
    acceptedFileTypes: ".gif",
    maxFileSize: 100 * 1024 * 1024, // 100MB for GIFs
    icon: <FileImage className="w-4 h-4 mr-1" />
  };

  return <CompressTemplate config={config} />;
};

export default GifCompressor;