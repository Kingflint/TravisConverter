import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ChevronDown, Video, Image, FileText, Sparkles, Settings } from "lucide-react";
import { navigationData } from "@/data/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  className?: string;
}

export const MegaMenu = ({ className }: MegaMenuProps) => {
  const [openModal, setOpenModal] = useState<string | null>(null);

  const getIconForCategory = (category: string) => {
    switch (category.toLowerCase()) {
      case 'convert':
        return <Settings className="mr-2 h-4 w-4" />;
      case 'compress':
        return <FileText className="mr-2 h-4 w-4" />;
      case 'tools':
        return <Sparkles className="mr-2 h-4 w-4" />;
      case 'api':
        return <Video className="mr-2 h-4 w-4" />;
      default:
        return null;
    }
  };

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
    <nav className={cn("hidden lg:flex items-center space-x-1", className)}>
      {navigationData.map((category) => (
        <Dialog key={category.title} open={openModal === category.title} onOpenChange={(open) => setOpenModal(open ? category.title : null)}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center text-foreground hover:text-primary transition-colors"
            >
              {category.title}
              <ChevronDown className="ml-1 h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-6xl w-full p-8">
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
                          onClick={() => setOpenModal(null)}
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      ))}

      {/* Pricing link (not part of mega menu) */}
      <Button variant="ghost" className="text-foreground hover:text-primary">
        <a href="/pricing">Pricing</a>
      </Button>
    </nav>
  );
};