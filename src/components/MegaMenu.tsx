import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings, Wrench, Code, Archive } from "lucide-react";
import { navigationData, NavCategory } from "@/data/navLinks";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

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
    if (sectionTitle.includes('Tools')) {
      return <Wrench className="mr-2 h-4 w-4" />;
    }
    if (sectionTitle.includes('API') || sectionTitle.includes('Documentation')) {
      return <Code className="mr-2 h-4 w-4" />;
    }
    if (sectionTitle.includes('Compression')) {
      return <Archive className="mr-2 h-4 w-4" />;
    }
    return <Settings className="mr-2 h-4 w-4" />;
  };

  const renderDropdown = (category: NavCategory) => (
    <div key={category.title} className="relative">
      <Button
        variant="ghost"
        className="flex items-center text-foreground hover:text-primary transition-colors"
        onClick={() => setOpenCategory(openCategory === category.title ? null : category.title)}
      >
        {category.title}
        <ChevronDown className={cn(
          "ml-1 h-4 w-4 transition-transform",
          openCategory === category.title && "rotate-180"
        )} />
      </Button>
      
      {openCategory === category.title && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setOpenCategory(null)}
          />
          
          {/* Centered Modal */}
          <div className="fixed top-16 left-1/2 transform -translate-x-1/2 w-[960px] max-w-[95vw] z-50 bg-background border border-border shadow-lg rounded-lg">
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-0">
                {category.sections.map((section, index) => (
                  <div 
                    key={section.title} 
                    className={cn(
                      "space-y-4 px-4 first:pl-0 last:pr-0",
                      "border-r border-border last:border-r-0",
                      "md:border-r md:last:border-r-0",
                      "border-r-0 border-b border-b-border last:border-b-0",
                      "md:border-b-0"
                    )}
                  >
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
                            className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1 hover:bg-muted/50 px-2 rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            role="menuitem"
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
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className={cn("hidden lg:flex items-center space-x-1", className)}>
      {/* Navigation Dropdown Triggers */}
      {navigationData.map((category) => renderDropdown(category))}

      {/* Pricing link */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </div>
  );
};