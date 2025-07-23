import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Video, 
  Music, 
  Image, 
  FileText, 
  Archive, 
  Calculator,
  Smartphone,
  Globe
} from "lucide-react";

const categories = [
  {
    title: "Video Converter",
    icon: Video,
    items: [
      "MP4 Converter",
      "Video to GIF", 
      "MOV to MP4",
      "Video Converter"
    ]
  },
  {
    title: "Audio Converter", 
    icon: Music,
    items: [
      "MP3 Converter",
      "MP4 to MP3",
      "Video to MP3", 
      "Audio Converter"
    ]
  },
  {
    title: "Image Converter",
    icon: Image,
    items: [
      "JPG to PDF",
      "PDF to JPG", 
      "HEIC to JPG",
      "Image to PDF",
      "Image Converter"
    ]
  },
  {
    title: "Document & Ebook",
    icon: FileText,
    items: [
      "PDF to WORD",
      "EPUB to PDF",
      "EPUB to MOBI",
      "Document Converter"
    ]
  },
  {
    title: "Archive & Time",
    icon: Archive,
    items: [
      "RAR to Zip",
      "PST to EST", 
      "CST to EST",
      "Archive Converter"
    ]
  },
  {
    title: "Unit Converter",
    icon: Calculator,
    items: [
      "Lbs to Kg",
      "Kg to Lbs",
      "Feet to Meters", 
      "Unit Converter"
    ]
  },
  {
    title: "Web Apps",
    icon: Globe,
    items: [
      "Collage Maker",
      "Image Resizer",
      "Crop Image",
      "Color Picker"
    ]
  },
  {
    title: "Mobile Apps", 
    icon: Smartphone,
    items: [
      "Collage Maker Android",
      "Collage Maker iOS",
      "Image Converter Android",
      "Image Converter iOS"
    ]
  }
];

export const ConverterCategories = () => {
  return (
    <section className="py-16 bg-gradient-subtle">
      <div className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <Card key={index} className="hover:shadow-soft transition-all duration-300 group">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <category.icon className="w-5 h-5 text-primary" />
                  <span>{category.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {category.items.map((item, itemIndex) => (
                  <Button
                    key={itemIndex}
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    {item}
                  </Button>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};