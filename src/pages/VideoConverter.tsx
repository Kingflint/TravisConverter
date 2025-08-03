import { ConverterTemplate } from "@/components/ConverterTemplate";

const VideoConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Online Video Converter",
        description: "Easily convert your videos to MP4, MOV, MKV, and more.",
        inputFormat: "video",
        outputFormat: "mp4",
        category: "video",
        acceptedFileTypes: "video/*",
        maxFileSize: 1024 * 1024 * 1024, // 1GB
      }}
    />
  );
};

export default VideoConverter;