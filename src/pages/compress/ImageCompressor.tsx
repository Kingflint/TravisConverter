import React from 'react';
import { CompressTemplate } from '@/components/CompressTemplate';
import { Image } from 'lucide-react';

const config = {
  title: "Image Compressor",
  description: "Compress image files to reduce file size while maintaining quality.",
  inputFormat: "image",
  category: "image",
  acceptedFileTypes: "image/jpeg,image/png,image/webp,image/bmp,image/tiff,image/gif",
  maxFileSize: 100 * 1024 * 1024, // 100MB
  icon: <Image className="w-4 h-4 mr-1" />
};

const ImageCompressor = () => {
  return <CompressTemplate config={config} />;
};

export default ImageCompressor;