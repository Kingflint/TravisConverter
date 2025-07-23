import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { navigationData } from "@/data/navLinks";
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

          {/* Mega Menu Dropdown */}
          {activeMenu === category.title && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-screen max-w-4xl bg-background border border-border shadow-lg rounded-none mt-0 px-8 py-6 z-50">
              <div className={cn(
                "grid gap-8",
                category.sections.length <= 2 ? "grid-cols-2" :
                category.sections.length === 3 ? "grid-cols-3" :
                category.sections.length === 4 ? "grid-cols-4" : "grid-cols-5"
              )}>
                {category.sections.map((section) => (
                  <div key={section.title} className="space-y-3">
                    <h3 className="font-semibold text-foreground text-sm uppercase tracking-wide border-b border-border pb-2">
                      {section.title}
                    </h3>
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
    </nav>
  );
};