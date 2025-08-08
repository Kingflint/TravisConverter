export const Footer = () => {
  const videoConverters = [
    { name: "MP4 Converter", href: "/convert/mp4-converter" },
    { name: "Video to GIF", href: "/convert/convert/video-to-gif" },
    { name: "MOV to MP4", href: "/convert/mov-to-mp4" },
    { name: "Video Converter", href: "/convert/video-converter" }
  ];

  const audioConverters = [
    { name: "MP3 Converter", href: "/convert/mp3-converter" },
    { name: "MP4 to MP3", href: "/convert/mp4-to-mp3" },
    { name: "Video to MP3", href: "/convert/video-to-mp3" },
    { name: "Audio Converter", href: "/convert/audio-converter" }
  ];

  const imageConverters = [
    { name: "JPG to PDF", href: "/convert/jpg-to-pdf" },
    { name: "PDF to JPG", href: "/convert/pdf-to-jpg" },
    { name: "HEIC to JPG", href: "/convert/heic-to-jpg" },
    { name: "Image to PDF", href: "/convert/convert/image-to-pdf" },
    { name: "Image Converter", href: "/convert/image-converter" }
  ];

  const documentEbook = [
    { name: "PDF to WORD", href: "/convert/pdf-to-word" },
    { name: "EPUB to PDF", href: "/convert/epub-to-pdf" },
    { name: "Document Converter", href: "/convert/document-converter" }
  ];

  const archiveTime = [
    { name: "RAR to Zip", href: "/convert/archive-converter" },
    { name: "PST to EST", href: "/convert/time-converter" },
    { name: "CST to EST", href: "/convert/time-converter" },
    { name: "Archive Converter", href: "/convert/archive-converter" }
  ];

  const unitConverter = [
    { name: "Lbs to Kg", href: "/convert/unit-converter" },
    { name: "Kg to Lbs", href: "/convert/unit-converter" },
    { name: "Feet to Meters", href: "/convert/unit-converter" },
    { name: "Unit Converter", href: "/convert/unit-converter" }
  ];

  const webApps = [
    { name: "Collage Maker", href: "https://www.photojoiner.com/features/collage-maker" },
    { name: "Image Resizer", href: "https://imageresizer.com/" },
    { name: "Crop Image", href: "https://imageresizer.com/crop-image" },
    { name: "Color Picker", href: "https://imageresizer.com/color-picker" }
  ];

  const mobileApps = [
    { name: "Collage Maker Android", href: "https://play.google.com/store/apps/details?id=com.freeconvert.collagemaker" },
    { name: "Collage Maker iOS", href: "https://apps.apple.com/us/app/collage-maker-photojoiner/id1587802950" },
    { name: "Image Converter Android", href: "https://play.google.com/store/apps/details?id=com.freeconvert.image_converter" },
    { name: "Image Converter iOS", href: "https://apps.apple.com/us/app/image-converter-pixconverter/id1570076731" }
  ];


  return (
    <footer className="bg-muted/30 border-t">
      <div className="container px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Video Converter */}
          <div className="space-y-4">
            <h3 className="font-semibold">Video Converter</h3>
            <ul className="space-y-2 text-sm">
              {videoConverters.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Audio Converter */}
          <div className="space-y-4">
            <h3 className="font-semibold">Audio Converter</h3>
            <ul className="space-y-2 text-sm">
              {audioConverters.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Image Converter */}
          <div className="space-y-4">
            <h3 className="font-semibold">Image Converter</h3>
            <ul className="space-y-2 text-sm">
              {imageConverters.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Document & Ebook */}
          <div className="space-y-4">
            <h3 className="font-semibold">Document & Ebook</h3>
            <ul className="space-y-2 text-sm">
              {documentEbook.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Archive & Time */}
          <div className="space-y-4">
            <h3 className="font-semibold">Archive & Time</h3>
            <ul className="space-y-2 text-sm">
              {archiveTime.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Unit Converter */}
          <div className="space-y-4">
            <h3 className="font-semibold">Unit Converter</h3>
            <ul className="space-y-2 text-sm">
              {unitConverter.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Web Apps */}
          <div className="space-y-4">
            <h3 className="font-semibold">Web Apps</h3>
            <ul className="space-y-2 text-sm">
              {webApps.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors" target="_blank" rel="noopener noreferrer">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile Apps */}
          <div className="space-y-4">
            <h3 className="font-semibold">Mobile Apps</h3>
            <ul className="space-y-2 text-sm">
              {mobileApps.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-muted-foreground hover:text-foreground transition-colors" target="_blank" rel="noopener noreferrer">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

      

        {/* Brand and Copyright */}
        <div className="border-t mt-8 pt-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-bold text-xl text-primary">FreeConvert</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © FreeConvert.com <a href="/changelog" className="hover:text-foreground">v2.30</a> All rights reserved (2025)
          </p>
          <div className="mt-4">
            <a href="/report-bug" className="text-sm text-muted-foreground hover:text-foreground">
              Report a Bug
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};