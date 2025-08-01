import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock } from "lucide-react";

const TimeConverter = () => {
  const [fromTimeZone, setFromTimeZone] = useState("America/New_York");
  const [toTimeZone, setToTimeZone] = useState("Europe/London");
  const [currentTime, setCurrentTime] = useState(new Date());

  const timeZones = [
    { value: "America/New_York", label: "Eastern Time (EST)", offset: "UTC-5" },
    { value: "America/Chicago", label: "Central Time (CST)", offset: "UTC-6" },
    { value: "America/Denver", label: "Mountain Time (MST)", offset: "UTC-7" },
    { value: "America/Los_Angeles", label: "Pacific Time (PST)", offset: "UTC-8" },
    { value: "Europe/London", label: "Greenwich Mean Time (GMT)", offset: "UTC+0" },
    { value: "Europe/Paris", label: "Central European Time (CET)", offset: "UTC+1" },
    { value: "Europe/Moscow", label: "Moscow Standard Time (MSK)", offset: "UTC+3" },
    { value: "Asia/Dubai", label: "Gulf Standard Time (GST)", offset: "UTC+4" },
    { value: "Asia/Kolkata", label: "India Standard Time (IST)", offset: "UTC+5:30" },
    { value: "Asia/Shanghai", label: "China Standard Time (CST)", offset: "UTC+8" },
    { value: "Asia/Tokyo", label: "Japan Standard Time (JST)", offset: "UTC+9" },
    { value: "Australia/Sydney", label: "Australian Eastern Time (AEST)", offset: "UTC+10" },
    { value: "Pacific/Auckland", label: "New Zealand Standard Time (NZST)", offset: "UTC+12" }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date, timeZone: string) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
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
    const now = new Date();
    const fromDate = new Date(now.toLocaleString("en-US", {timeZone: fromTz}));
    const toDate = new Date(now.toLocaleString("en-US", {timeZone: toTz}));
    const diffMs = toDate.getTime() - fromDate.getTime();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    
    if (diffHours === 0) return "Same time";
    return diffHours > 0 ? `+${diffHours} hours` : `${diffHours} hours`;
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="Time Zone Converter - Convert Time Between Time Zones"
        description="Free online time zone converter. Convert time between different time zones around the world."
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
            Convert time between different time zones around the world
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Time Zone Selection */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">From Time Zone</h3>
                <Select value={fromTimeZone} onValueChange={setFromTimeZone}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label} ({tz.offset})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">To Time Zone</h3>
                <Select value={toTimeZone} onValueChange={setToTimeZone}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label} ({tz.offset})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </div>

          {/* Time Display */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="bg-gradient-primary text-white p-6 rounded-lg mb-4">
                    <div className="text-5xl font-bold mb-2">
                      {formatTime(currentTime, fromTimeZone)}
                    </div>
                    <div className="text-lg opacity-90">
                      {formatDate(currentTime, fromTimeZone)}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getTimeZoneInfo(fromTimeZone)?.label}
                  </div>
                </div>

                <div className="text-center">
                  <div className="bg-gradient-primary text-white p-6 rounded-lg mb-4">
                    <div className="text-5xl font-bold mb-2">
                      {formatTime(currentTime, toTimeZone)}
                    </div>
                    <div className="text-lg opacity-90">
                      {formatDate(currentTime, toTimeZone)}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getTimeZoneInfo(toTimeZone)?.label}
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
                  <p className="text-sm text-muted-foreground">Select the source time zone from the dropdown</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                  <p className="text-sm text-muted-foreground">Choose the target time zone you want to convert to</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                  <p className="text-sm text-muted-foreground">View the converted time in real-time with automatic updates</p>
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
                      {tz.label.split(' (')[0]}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {tz.offset}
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