import { Button } from "@/components/ui/button";

const footerSections = [
  {
    title: "Product",
    links: ["About Us", "Donate", "Privacy", "Terms", "Security and Compliance"]
  },
  {
    title: "Support", 
    links: ["Contact", "Status", "FAQ", "API Documentation"]
  },
  {
    title: "Company",
    links: ["About", "Careers", "Press", "Partners"]
  }
];

export const Footer = () => {
  return (
    <footer className="bg-muted border-t">
      <div className="container px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">F</span>
              </div>
              <span className="font-bold text-xl">FreeConvert</span>
            </div>
            <p className="text-sm text-muted-foreground">
              The most trusted online file converter. Convert any file format to another with ease.
            </p>
          </div>

          {/* Footer Links */}
          {footerSections.map((section, index) => (
            <div key={index} className="space-y-4">
              <h4 className="font-semibold">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Button variant="link" className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground">
                      {link}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            © FreeConvert.com v2.30 All rights reserved (2025)
          </p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Button variant="link" className="text-sm">Report a Bug</Button>
          </div>
        </div>
      </div>
    </footer>
  );
};