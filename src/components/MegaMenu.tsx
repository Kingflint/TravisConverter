import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, Video, Image, FileText, Zap, Folder } from "lucide-react";
import { navigationData, convertSections } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const handleMouseEnter = (menu: string) => {
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    setActiveMenu(null);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Video": return Video;
      case "Image": return Image;
      case "FileText": return FileText;
      case "Zap": return Zap;
      case "Folder": return Folder;
      default: return FileText;
    }
  };

  return (
    <nav className={cn("hidden lg:flex items-center space-x-1", className)}>
      {navigationData.map((category) => (
        <div
          key={category.title}
          className="relative"
          onMouseEnter={() => handleMouseEnter(category.title)}
          onMouseLeave={handleMouseLeave}
        >
          <Button
            variant="ghost"
            className={cn(
              "flex items-center text-foreground hover:text-primary transition-colors",
              activeMenu === category.title && "text-primary"
            )}
          >
            {category.title}
            <ChevronDown className="ml-1 h-4 w-4" />
          </Button>

          {/* Convert Mega Menu Dropdown */}
          {activeMenu === category.title && category.title === "Convert" && (
            <div className="fixed top-full left-0 w-full bg-white border-t border-gray-200 shadow-lg z-50" style={{ marginTop: '0px' }}>
              <div className="container mx-auto px-8 py-8">
                <div className="grid grid-cols-5 gap-8">
                  {convertSections.map((section) => {
                    const IconComponent = getIcon(section.icon);
                    return (
                      <div key={section.title} className="space-y-4">
                        <div className="flex items-center space-x-2 pb-2">
                          <IconComponent className="h-5 w-5 text-gray-600" />
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {section.title}
                          </h3>
                        </div>
                        <ul className="space-y-2">
                          {section.items.map((item) => (
                            <li key={item.href}>
                              <a
                                href={item.href}
                                className="block text-sm text-gray-600 hover:text-blue-600 transition-colors py-1"
                              >
                                {item.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Other dropdowns placeholder */}
          {activeMenu === category.title && category.title !== "Convert" && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-64 bg-white border border-gray-200 shadow-lg rounded-lg mt-1 p-4 z-50">
              <p className="text-sm text-gray-600">Coming soon...</p>
            </div>
          )}
        </div>
      ))}

      {/* Pricing link (not part of mega menu) */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </nav>
  );
};