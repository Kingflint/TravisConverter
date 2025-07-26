import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings, X } from "lucide-react";
import { navigationData } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const convertCategory = navigationData.find(cat => cat.title === "Convert");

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

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen]);

  return (
    <div className={cn("hidden lg:flex items-center space-x-1", className)}>
      {/* Convert Modal Trigger */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center text-foreground hover:text-primary transition-colors"
            aria-expanded={isOpen}
            aria-haspopup="dialog"
          >
            Convert
            <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          </Button>
        </DialogTrigger>
        
        <DialogContent 
          className="max-w-6xl w-full p-0 bg-background border border-border shadow-2xl"
          style={{ 
            position: 'fixed',
            top: '80px', // Position just below navbar
            left: '50%',
            transform: 'translateX(-50%)',
            margin: 0
          }}
        >
          {/* Custom close button */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 z-10"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Modal Content */}
          <div className="p-8">
            <div className="grid grid-cols-5 gap-8">
              {convertCategory?.sections.map((section) => (
                <div key={section.title} className="space-y-4">
                  <div className="flex items-center">
                    {getSectionIcon(section.title)}
                    <h3 className="font-semibold text-foreground text-sm">
                      {section.title}
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {section.items.map((item, index) => (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1 hover:bg-muted/50 px-2 rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          onClick={() => setIsOpen(false)}
                          tabIndex={isOpen ? 0 : -1}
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
        </DialogContent>
      </Dialog>

      {/* Other navigation items */}
      {navigationData.filter(cat => cat.title !== "Convert").map((category) => (
        <Button 
          key={category.title}
          variant="ghost" 
          className="flex items-center text-foreground hover:text-primary transition-colors"
        >
          {category.title}
          <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      ))}

      {/* Pricing link */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </div>
  );
};