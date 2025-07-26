import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings, X, Wrench, Code, Archive } from "lucide-react";
import { navigationData, NavCategory } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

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

  const getCategoryIcon = (categoryTitle: string) => {
    switch (categoryTitle) {
      case "Convert":
        return <Sparkles className="mr-1 h-4 w-4" />;
      case "Compress":
        return <Archive className="mr-1 h-4 w-4" />;
      case "Tools":
        return <Wrench className="mr-1 h-4 w-4" />;
      case "API":
        return <Code className="mr-1 h-4 w-4" />;
      default:
        return null;
    }
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
      }
    };

    if (activeModal) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [activeModal]);

  // Determine grid columns based on category
  const getGridColumns = (category: NavCategory) => {
    const sectionCount = category.sections.length;
    if (sectionCount <= 2) return "grid-cols-2";
    if (sectionCount <= 3) return "grid-cols-3";
    if (sectionCount <= 4) return "grid-cols-4";
    return "grid-cols-5";
  };

  const renderModal = (category: NavCategory) => (
    <Dialog 
      key={category.title}
      open={activeModal === category.title} 
      onOpenChange={(open) => setActiveModal(open ? category.title : null)}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center text-foreground hover:text-primary transition-colors"
          aria-expanded={activeModal === category.title}
          aria-haspopup="dialog"
          onClick={() => setActiveModal(activeModal === category.title ? null : category.title)}
        >
          {category.title}
          <ChevronDown className={cn(
            "ml-1 h-4 w-4 transition-transform", 
            activeModal === category.title && "rotate-180"
          )} />
        </Button>
      </DialogTrigger>
      
      <DialogContent 
        className="max-w-6xl w-full p-0 bg-background border border-border shadow-2xl"
        style={{ 
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          margin: 0
        }}
      >
        {/* Custom close button */}
        <button
          onClick={() => setActiveModal(null)}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 z-10"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Content */}
        <div className="p-8">
          <div className={cn("grid gap-8", getGridColumns(category))}>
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
                        className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1 hover:bg-muted/50 px-2 rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        onClick={() => setActiveModal(null)}
                        tabIndex={activeModal === category.title ? 0 : -1}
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
  );

  return (
    <div className={cn("hidden lg:flex items-center space-x-1", className)}>
      {/* Navigation Modal Triggers */}
      {navigationData.map((category) => renderModal(category))}

      {/* Pricing link */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </div>
  );
};