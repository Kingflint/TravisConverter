import React from 'react';
import { CompressTemplate } from '@/components/CompressTemplate';
import { Image } from 'lucide-react';

const config = {
  title: "JPEG Compressor",
  description: "Compress JPEG files to reduce file size while maintaining quality.",
  inputFormat: "jpeg",
  category: "image",
  acceptedFileTypes: ".jpeg,.jpg",
  maxFileSize: 100 * 1024 * 1024, // 100MB
  icon: <Image className="w-4 h-4 mr-1" />
};

const JpegCompressor = () => {
  return <CompressTemplate config={config} />;
};

export default JpegCompressor;