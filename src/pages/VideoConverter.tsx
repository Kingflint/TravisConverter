import { ConverterTemplate } from "@/components/ConverterTemplate";

const VideoConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Online Video Converter",
        description: "Convert your videos to MP4, MOV, MKV, and extract audio to MP3, WAV, and more.",
        inputFormat: "video",
        outputFormat: "mp4",
        category: "video,audio",
        acceptedFileTypes: "video/*",
        maxFileSize: 1024 * 1024 * 1024, // 1GB
      }}
    />
  );
};

export default VideoConverter;