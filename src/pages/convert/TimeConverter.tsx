import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Clock, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

const TimeConverter = () => {
  const [fromTimeZone, setFromTimeZone] = useState("America/New_York");
  const [toTimeZone, setToTimeZone] = useState("Europe/London");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [customTime, setCustomTime] = useState("");
  const [fromTimeZoneOpen, setFromTimeZoneOpen] = useState(false);
  const [toTimeZoneOpen, setToTimeZoneOpen] = useState(false);
  const [timeError, setTimeError] = useState("");

  // Comprehensive global time zone list
  const timeZones = [
    // Africa
    { value: "Africa/Abidjan", label: "Greenwich Mean Time", city: "Abidjan", region: "Africa" },
    { value: "Africa/Accra", label: "Ghana Mean Time", city: "Accra", region: "Africa" },
    { value: "Africa/Addis_Ababa", label: "East Africa Time", city: "Addis Ababa", region: "Africa" },
    { value: "Africa/Algiers", label: "Central European Time", city: "Algiers", region: "Africa" },
    { value: "Africa/Cairo", label: "Eastern European Time", city: "Cairo", region: "Africa" },
    { value: "Africa/Casablanca", label: "Western European Time", city: "Casablanca", region: "Africa" },
    { value: "Africa/Johannesburg", label: "South Africa Standard Time", city: "Johannesburg", region: "Africa" },
    { value: "Africa/Lagos", label: "West Africa Time", city: "Lagos", region: "Africa" },
    { value: "Africa/Nairobi", label: "East Africa Time", city: "Nairobi", region: "Africa" },

    // America - North America
    { value: "America/Anchorage", label: "Alaska Standard Time", city: "Anchorage", region: "America" },
    { value: "America/Chicago", label: "Central Standard Time", city: "Chicago", region: "America" },
    { value: "America/Denver", label: "Mountain Standard Time", city: "Denver", region: "America" },
    { value: "America/Detroit", label: "Eastern Standard Time", city: "Detroit", region: "America" },
    { value: "America/Los_Angeles", label: "Pacific Standard Time", city: "Los Angeles", region: "America" },
    { value: "America/New_York", label: "Eastern Standard Time", city: "New York", region: "America" },
    { value: "America/Phoenix", label: "Mountain Standard Time", city: "Phoenix", region: "America" },
    { value: "America/Toronto", label: "Eastern Standard Time", city: "Toronto", region: "America" },
    { value: "America/Vancouver", label: "Pacific Standard Time", city: "Vancouver", region: "America" },

    // America - Central America
    { value: "America/Belize", label: "Central Standard Time", city: "Belize City", region: "America" },
    { value: "America/Costa_Rica", label: "Central Standard Time", city: "San José", region: "America" },
    { value: "America/Guatemala", label: "Central Standard Time", city: "Guatemala City", region: "America" },
    { value: "America/Havana", label: "Cuba Standard Time", city: "Havana", region: "America" },
    { value: "America/Jamaica", label: "Eastern Standard Time", city: "Kingston", region: "America" },
    { value: "America/Mexico_City", label: "Central Standard Time", city: "Mexico City", region: "America" },
    { value: "America/Panama", label: "Eastern Standard Time", city: "Panama City", region: "America" },

    // America - South America
    { value: "America/Argentina/Buenos_Aires", label: "Argentina Time", city: "Buenos Aires", region: "America" },
    { value: "America/Bogota", label: "Colombia Time", city: "Bogotá", region: "America" },
    { value: "America/Caracas", label: "Venezuela Time", city: "Caracas", region: "America" },
    { value: "America/La_Paz", label: "Bolivia Time", city: "La Paz", region: "America" },
    { value: "America/Lima", label: "Peru Time", city: "Lima", region: "America" },
    { value: "America/Montevideo", label: "Uruguay Standard Time", city: "Montevideo", region: "America" },
    { value: "America/Santiago", label: "Chile Standard Time", city: "Santiago", region: "America" },
    { value: "America/Sao_Paulo", label: "Brasília Time", city: "São Paulo", region: "America" },

    // Asia - East Asia
    { value: "Asia/Hong_Kong", label: "Hong Kong Time", city: "Hong Kong", region: "Asia" },
    { value: "Asia/Macau", label: "China Standard Time", city: "Macau", region: "Asia" },
    { value: "Asia/Shanghai", label: "China Standard Time", city: "Shanghai", region: "Asia" },
    { value: "Asia/Seoul", label: "Korea Standard Time", city: "Seoul", region: "Asia" },
    { value: "Asia/Tokyo", label: "Japan Standard Time", city: "Tokyo", region: "Asia" },
    { value: "Asia/Taipei", label: "China Standard Time", city: "Taipei", region: "Asia" },

    // Asia - Southeast Asia
    { value: "Asia/Bangkok", label: "Indochina Time", city: "Bangkok", region: "Asia" },
    { value: "Asia/Ho_Chi_Minh", label: "Indochina Time", city: "Ho Chi Minh City", region: "Asia" },
    { value: "Asia/Jakarta", label: "Western Indonesia Time", city: "Jakarta", region: "Asia" },
    { value: "Asia/Kuala_Lumpur", label: "Malaysia Time", city: "Kuala Lumpur", region: "Asia" },
    { value: "Asia/Manila", label: "Philippine Time", city: "Manila", region: "Asia" },
    { value: "Asia/Singapore", label: "Singapore Standard Time", city: "Singapore", region: "Asia" },

    // Asia - South Asia
    { value: "Asia/Colombo", label: "India Standard Time", city: "Colombo", region: "Asia" },
    { value: "Asia/Dhaka", label: "Bangladesh Standard Time", city: "Dhaka", region: "Asia" },
    { value: "Asia/Karachi", label: "Pakistan Standard Time", city: "Karachi", region: "Asia" },
    { value: "Asia/Kathmandu", label: "Nepal Time", city: "Kathmandu", region: "Asia" },
    { value: "Asia/Kolkata", label: "India Standard Time", city: "Mumbai", region: "Asia" },

    // Asia - Central Asia
    { value: "Asia/Almaty", label: "Almaty Time", city: "Almaty", region: "Asia" },
    { value: "Asia/Baku", label: "Azerbaijan Time", city: "Baku", region: "Asia" },
    { value: "Asia/Tashkent", label: "Uzbekistan Time", city: "Tashkent", region: "Asia" },
    { value: "Asia/Yerevan", label: "Armenia Time", city: "Yerevan", region: "Asia" },

    // Asia - West Asia
    { value: "Asia/Bahrain", label: "Arabia Standard Time", city: "Manama", region: "Asia" },
    { value: "Asia/Dubai", label: "Gulf Standard Time", city: "Dubai", region: "Asia" },
    { value: "Asia/Kuwait", label: "Arabia Standard Time", city: "Kuwait City", region: "Asia" },
    { value: "Asia/Qatar", label: "Arabia Standard Time", city: "Doha", region: "Asia" },
    { value: "Asia/Riyadh", label: "Arabia Standard Time", city: "Riyadh", region: "Asia" },
    { value: "Asia/Tehran", label: "Iran Standard Time", city: "Tehran", region: "Asia" },

    // Europe - Western Europe
    { value: "Europe/Dublin", label: "Greenwich Mean Time", city: "Dublin", region: "Europe" },
    { value: "Europe/Lisbon", label: "Western European Time", city: "Lisbon", region: "Europe" },
    { value: "Europe/London", label: "Greenwich Mean Time", city: "London", region: "Europe" },
    { value: "Europe/Madrid", label: "Central European Time", city: "Madrid", region: "Europe" },

    // Europe - Central Europe
    { value: "Europe/Amsterdam", label: "Central European Time", city: "Amsterdam", region: "Europe" },
    { value: "Europe/Berlin", label: "Central European Time", city: "Berlin", region: "Europe" },
    { value: "Europe/Brussels", label: "Central European Time", city: "Brussels", region: "Europe" },
    { value: "Europe/Paris", label: "Central European Time", city: "Paris", region: "Europe" },
    { value: "Europe/Prague", label: "Central European Time", city: "Prague", region: "Europe" },
    { value: "Europe/Rome", label: "Central European Time", city: "Rome", region: "Europe" },
    { value: "Europe/Stockholm", label: "Central European Time", city: "Stockholm", region: "Europe" },
    { value: "Europe/Vienna", label: "Central European Time", city: "Vienna", region: "Europe" },
    { value: "Europe/Warsaw", label: "Central European Time", city: "Warsaw", region: "Europe" },
    { value: "Europe/Zurich", label: "Central European Time", city: "Zurich", region: "Europe" },

    // Europe - Eastern Europe
    { value: "Europe/Athens", label: "Eastern European Time", city: "Athens", region: "Europe" },
    { value: "Europe/Bucharest", label: "Eastern European Time", city: "Bucharest", region: "Europe" },
    { value: "Europe/Helsinki", label: "Eastern European Time", city: "Helsinki", region: "Europe" },
    { value: "Europe/Istanbul", label: "Turkey Time", city: "Istanbul", region: "Europe" },
    { value: "Europe/Kiev", label: "Eastern European Time", city: "Kiev", region: "Europe" },
    { value: "Europe/Moscow", label: "Moscow Standard Time", city: "Moscow", region: "Europe" },
    { value: "Europe/Sofia", label: "Eastern European Time", city: "Sofia", region: "Europe" },

    // Australia & Oceania
    { value: "Australia/Adelaide", label: "Australian Central Standard Time", city: "Adelaide", region: "Australia" },
    { value: "Australia/Brisbane", label: "Australian Eastern Standard Time", city: "Brisbane", region: "Australia" },
    { value: "Australia/Darwin", label: "Australian Central Standard Time", city: "Darwin", region: "Australia" },
    { value: "Australia/Melbourne", label: "Australian Eastern Standard Time", city: "Melbourne", region: "Australia" },
    { value: "Australia/Perth", label: "Australian Western Standard Time", city: "Perth", region: "Australia" },
    { value: "Australia/Sydney", label: "Australian Eastern Standard Time", city: "Sydney", region: "Australia" },

    // Pacific
    { value: "Pacific/Auckland", label: "New Zealand Standard Time", city: "Auckland", region: "Pacific" },
    { value: "Pacific/Fiji", label: "Fiji Time", city: "Suva", region: "Pacific" },
    { value: "Pacific/Guam", label: "Chamorro Standard Time", city: "Hagåtña", region: "Pacific" },
    { value: "Pacific/Honolulu", label: "Hawaii-Aleutian Standard Time", city: "Honolulu", region: "Pacific" },
    { value: "Pacific/Pago_Pago", label: "Samoa Standard Time", city: "Pago Pago", region: "Pacific" },
    { value: "Pacific/Tahiti", label: "Tahiti Time", city: "Papeete", region: "Pacific" },
    { value: "Pacific/Tongatapu", label: "Tonga Time", city: "Nuku'alofa", region: "Pacific" },

    // Atlantic
    { value: "Atlantic/Azores", label: "Azores Time", city: "Ponta Delgada", region: "Atlantic" },
    { value: "Atlantic/Cape_Verde", label: "Cape Verde Time", city: "Praia", region: "Atlantic" },
    { value: "Atlantic/Reykjavik", label: "Greenwich Mean Time", city: "Reykjavik", region: "Atlantic" },

    // Indian Ocean
    { value: "Indian/Maldives", label: "Maldives Time", city: "Malé", region: "Indian" },
    { value: "Indian/Mauritius", label: "Mauritius Time", city: "Port Louis", region: "Indian" }
  ];

  useEffect(() => {
    // Don't update time when dropdowns are open to prevent interference
    if (fromTimeZoneOpen || toTimeZoneOpen) return;
    
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [fromTimeZoneOpen, toTimeZoneOpen]);

  const parseTimeInput = (timeStr: string): Date | null => {
    if (!timeStr.trim()) return null;
    
    // Clean the input
    const cleanTime = timeStr.trim().toLowerCase();
    
    // Match various time formats
    const timeRegex = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?$/;
    const match = cleanTime.match(timeRegex);
    
    if (!match) return null;
    
    let [, hourStr, minuteStr, secondStr, period] = match;
    let hour = parseInt(hourStr);
    const minute = parseInt(minuteStr);
    const second = secondStr ? parseInt(secondStr) : 0;
    
    // Validate ranges
    if (minute >= 60 || second >= 60) return null;
    
    // Handle AM/PM
    if (period) {
      if (hour < 1 || hour > 12) return null;
      if (period === 'pm' && hour !== 12) hour += 12;
      if (period === 'am' && hour === 12) hour = 0;
    } else {
      // 24-hour format
      if (hour >= 24) return null;
    }
    
    const today = new Date();
    today.setHours(hour, minute, second, 0);
    return today;
  };

  const handleTimeInputChange = (value: string) => {
    setCustomTime(value);
    const parsedTime = parseTimeInput(value);
    
    if (value && !parsedTime) {
      setTimeError("Please enter a valid time (e.g., 14:30, 2:30 PM, 9:15 AM)");
    } else {
      setTimeError("");
    }
  };

  const getDisplayTime = () => {
    const parsedTime = parseTimeInput(customTime);
    return parsedTime || currentTime;
  };

  const formatTime = (date: Date, timeZone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const formatTime24 = (date: Date, timeZone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatDate = (date: Date, timeZone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  const getTimeZoneInfo = (timeZone: string) => {
    return timeZones.find(tz => tz.value === timeZone);
  };

  const getTimeDifference = (fromTz: string, toTz: string) => {
    const now = getDisplayTime();
    const fromDate = new Date(now.toLocaleString("en-US", {timeZone: fromTz}));
    const toDate = new Date(now.toLocaleString("en-US", {timeZone: toTz}));
    const diffMs = toDate.getTime() - fromDate.getTime();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    
    if (diffHours === 0) return "Same time";
    return diffHours > 0 ? `+${diffHours} hours` : `${diffHours} hours`;
  };

  const getUTCOffset = (timeZone: string) => {
    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en', {
        timeZone,
        timeZoneName: 'longOffset'
      });
      const parts = formatter.formatToParts(now);
      const offsetPart = parts.find(part => part.type === 'timeZoneName');
      return offsetPart ? offsetPart.value.replace('GMT', 'UTC') : 'UTC+0';
    } catch (error) {
      console.warn(`Unsupported time zone: ${timeZone}`);
      return 'UTC+0';
    }
  };

  const TimeZoneCombobox = ({ 
    value, 
    onChange, 
    open, 
    setOpen, 
    placeholder 
  }: {
    value: string;
    onChange: (value: string) => void;
    open: boolean;
    setOpen: (open: boolean) => void;
    placeholder: string;
  }) => {
    const selectedTimeZone = timeZones.find(tz => tz.value === value);
    
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selectedTimeZone ? (
              <span className="truncate">
                {selectedTimeZone.city} ({getUTCOffset(selectedTimeZone.value)})
              </span>
            ) : (
              placeholder
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0">
          <Command>
            <CommandInput placeholder="Search time zones..." />
            <CommandEmpty>No time zone found.</CommandEmpty>
            <CommandList className="max-h-[300px]">
              {Object.entries(
                timeZones.reduce((acc, tz) => {
                  if (!acc[tz.region]) acc[tz.region] = [];
                  acc[tz.region].push(tz);
                  return acc;
                }, {} as Record<string, typeof timeZones>)
              ).map(([region, zones]) => (
                <CommandGroup key={region} heading={region}>
                  {zones.map((timeZone) => (
                    <CommandItem
                      key={timeZone.value}
                      value={`${timeZone.city} ${timeZone.label} ${timeZone.value}`}
                      onSelect={() => {
                        onChange(timeZone.value);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === timeZone.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex justify-between w-full">
                        <span>{timeZone.city}</span>
                        <span className="text-muted-foreground text-sm">
                          {getUTCOffset(timeZone.value)}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="Time Zone Converter - Convert Time Between Time Zones"
        description="Free online time zone converter. Convert time between different time zones around the world with manual time input and real-time conversion."
      />
      <Header />
      <Breadcrumb 
        items={[
          { label: "Home", href: "/" },
          { label: "Time Converter", href: "/convert/time-converter" }
        ]} 
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Time Zone Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Convert time between different time zones with manual time input and real-time updates
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Time Input and Zone Selection */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="grid gap-6">
                {/* Manual Time Input */}
                <div className="space-y-2">
                  <Label htmlFor="time-input">Enter Time (optional)</Label>
                  <Input
                    id="time-input"
                    type="text"
                    placeholder="e.g., 14:30, 2:30 PM, 9:15 AM"
                    value={customTime}
                    onChange={(e) => handleTimeInputChange(e.target.value)}
                    className={cn(timeError && "border-destructive")}
                  />
                  {timeError && (
                    <p className="text-sm text-destructive">{timeError}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Leave empty to use current time. Supports 12-hour (2:30 PM) and 24-hour (14:30) formats.
                  </p>
                </div>

                {/* Time Zone Selection */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>From Time Zone</Label>
                    <TimeZoneCombobox
                      value={fromTimeZone}
                      onChange={setFromTimeZone}
                      open={fromTimeZoneOpen}
                      setOpen={setFromTimeZoneOpen}
                      placeholder="Select source time zone..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>To Time Zone</Label>
                    <TimeZoneCombobox
                      value={toTimeZone}
                      onChange={setToTimeZone}
                      open={toTimeZoneOpen}
                      setOpen={setToTimeZoneOpen}
                      placeholder="Select target time zone..."
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Time Display */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="bg-gradient-primary text-white p-6 rounded-lg mb-4">
                    <div className="text-4xl font-bold mb-2">
                      {formatTime(getDisplayTime(), fromTimeZone)}
                    </div>
                    <div className="text-lg opacity-90 mb-2">
                      {formatTime24(getDisplayTime(), fromTimeZone)}
                    </div>
                    <div className="text-base opacity-80">
                      {formatDate(getDisplayTime(), fromTimeZone)}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getTimeZoneInfo(fromTimeZone)?.city} ({getUTCOffset(fromTimeZone)})
                  </div>
                </div>

                <div className="text-center">
                  <div className="bg-gradient-primary text-white p-6 rounded-lg mb-4">
                    <div className="text-4xl font-bold mb-2">
                      {formatTime(getDisplayTime(), toTimeZone)}
                    </div>
                    <div className="text-lg opacity-90 mb-2">
                      {formatTime24(getDisplayTime(), toTimeZone)}
                    </div>
                    <div className="text-base opacity-80">
                      {formatDate(getDisplayTime(), toTimeZone)}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getTimeZoneInfo(toTimeZone)?.city} ({getUTCOffset(toTimeZone)})
                  </div>
                </div>
              </div>

              <div className="text-center mt-6 p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Time Difference</div>
                <div className="text-lg font-semibold">
                  {getTimeDifference(fromTimeZone, toTimeZone)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How it works */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">How to convert time zones?</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
                  <p className="text-sm text-muted-foreground">Enter a specific time or use current time</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                  <p className="text-sm text-muted-foreground">Search and select source and target time zones</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                  <p className="text-sm text-muted-foreground">View the converted time with automatic updates</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* World Clock */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">World Clock</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {timeZones.slice(0, 6).map((tz) => (
                  <div key={tz.value} className="p-4 border rounded-lg">
                    <div className="text-lg font-semibold">
                      {formatTime(currentTime, tz.value)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {tz.city}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {getUTCOffset(tz.value)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TimeConverter;