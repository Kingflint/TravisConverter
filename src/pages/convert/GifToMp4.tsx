import { ConverterTemplate } from "@/components/ConverterTemplate";

const GifToMp4 = () => {
  const config = {
    title: "GIF to MP4 Converter",
    description: "Convert GIF animations to MP4 videos online for free. Reduce file size while maintaining quality.",
    inputFormat: "gif",
    outputFormat: "mp4",
    category: "video",
    acceptedFileTypes: ".gif",
    maxFileSize: 100 * 1024 * 1024, // 100MB
    features: [
      {
        icon: "Zap",
        title: "Fast Conversion",
        description: "Convert GIF files to MP4 format quickly with optimized processing"
      },
      {
        icon: "Video", 
        title: "High Quality",
        description: "Maintain video quality while significantly reducing file size"
      },
      {
        icon: "Shield",
        title: "Secure & Free",
        description: "Convert files securely in your browser with no file size limits"
      }
    ]
  };

  return <ConverterTemplate config={config} />;
};

export default GifToMp4;
