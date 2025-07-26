import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings } from "lucide-react";
import { navigationData } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const getSectionIcon = (sectionTitle: string) => {
    if (sectionTitle.includes('Video') || sectionTitle.includes('Audio')) {
      return <Video className="mr-2 h-4 w-4" />;
    }
    if (sectionTitle.includes('Image')) {
      return <Image className="mr-2 h-4 w-4" />;
    }
    if (sectionTitle.includes('PDF') || sectionTitle.includes('Document')) {
      return <FileText className="mr-2 h-4 w-4" />;
    }
    if (sectionTitle.includes('GIF')) {
      return <Sparkles className="mr-2 h-4 w-4" />;
    }
    return <Settings className="mr-2 h-4 w-4" />;
  };

  return (
    <div className={cn("hidden lg:flex items-center space-x-1 relative", className)}>
      {navigationData.map((category) => (
        <div
          key={category.title}
          className="relative"
          onMouseEnter={() => setOpenDropdown(category.title)}
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <Button
            variant="ghost"
            className="flex items-center text-foreground hover:text-primary transition-colors"
          >
            {category.title}
            <ChevronDown className="ml-1 h-4 w-4" />
          </Button>
          
          {openDropdown === category.title && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 w-screen max-w-6xl bg-background border border-border rounded-lg shadow-lg z-50 p-8">
              <div className="grid grid-cols-5 gap-8">
                {category.sections.map((section) => (
                  <div key={section.title} className="space-y-4">
                    <div className="flex items-center">
                      {getSectionIcon(section.title)}
                      <h3 className="font-semibold text-foreground text-sm">
                        {section.title}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {section.items.map((item) => (
                        <li key={item.href}>
                          <a
                            href={item.href}
                            className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1 hover:bg-muted/50 px-2 rounded"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Pricing link (not part of mega menu) */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </div>
  );
};