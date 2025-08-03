import { ConverterTemplate } from "@/components/ConverterTemplate";

const AudioConverter = () => {
  return (
    <ConverterTemplate
      config={{
        title: "Audio Converter",
        description: "The best web app to convert audio files online.",
        inputFormat: "audio",
        outputFormat: "mp3",
        category: "audio",
        acceptedFileTypes: "audio/*",
        maxFileSize: 1024 * 1024 * 1024, // 1GB
      }}
    />
  );
};

export default AudioConverter;