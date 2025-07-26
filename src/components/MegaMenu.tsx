import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings, Wrench, Code, Archive } from "lucide-react";
import { navigationData, NavCategory } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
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

  // Determine grid columns based on category
  const getGridColumns = (category: NavCategory) => {
    const sectionCount = category.sections.length;
    if (sectionCount <= 2) return "grid-cols-2";
    if (sectionCount <= 3) return "grid-cols-3";
    if (sectionCount <= 4) return "grid-cols-4";
    return "grid-cols-5";
  };

  const renderDropdown = (category: NavCategory) => (
    <DropdownMenu key={category.title}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center text-foreground hover:text-primary transition-colors data-[state=open]:text-primary"
        >
          {category.title}
          <ChevronDown className="ml-1 h-4 w-4 transition-transform data-[state=open]:rotate-180" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        className="w-[900px] max-w-5xl p-0 bg-background border border-border shadow-lg"
        align="center"
        sideOffset={5}
      >
        {/* Dropdown Content */}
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
      </DropdownMenuContent>
    </DropdownMenu>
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