import { ToolTemplate } from "@/components/ToolTemplate";
import { Palette } from "lucide-react";

const ColorPicker = () => {
  const config = {
    title: "Color Picker",
    description: "Extract colors from images and get color codes in various formats (HEX, RGB, HSL).",
    inputFormat: "image",
    category: "image",
    acceptedFileTypes: "image/*",
    maxFileSize: 50 * 1024 * 1024, // 50MB
    icon: <Palette className="w-4 h-4 mr-1" />
  };

  return <ToolTemplate config={config} />;
};

export default ColorPicker;