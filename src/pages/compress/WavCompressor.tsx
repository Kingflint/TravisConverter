import React from 'react';
import { CompressTemplate } from '@/components/CompressTemplate';
import { Music } from 'lucide-react';

const config = {
  title: "WAV Compressor",
  description: "Compress WAV files to reduce file size while maintaining quality.",
  inputFormat: "audio",
  category: "audio",
  acceptedFileTypes: ".wav,audio/wav",
  maxFileSize: 1 * 1024 * 1024 * 1024, // 1GB
  icon: <Music className="w-4 h-4 mr-1" />
};

const WavCompressor = () => {
  return <CompressTemplate config={config} />;
};

export default WavCompressor;