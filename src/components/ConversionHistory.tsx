import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, History, Trash2, Clock } from "lucide-react";
import { formatFileSize, getCategoryIcon } from "@/utils/formatDetection";
import { useToast } from "@/hooks/use-toast";

export interface ConversionHistoryItem {
  id: string;
  originalFileName: string;
  originalFormat: string;
  targetFormat: string;
  fileSize: number;
  downloadUrl: string;
  convertedAt: Date;
  expiresAt: Date;
}

interface ConversionHistoryProps {
  history: ConversionHistoryItem[];
  onDownload: (item: ConversionHistoryItem) => void;
  onClearHistory: () => void;
  onRemoveItem: (id: string) => void;
}

export const ConversionHistory = ({
  history,
  onDownload,
  onClearHistory,
  onRemoveItem
}: ConversionHistoryProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  // Update current time every minute to show accurate expiry times
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const getTimeRemaining = (expiresAt: Date): string => {
    const now = currentTime.getTime();
    const expires = expiresAt.getTime();
    const remaining = expires - now;

    if (remaining <= 0) return "Expired";

    const minutes = Math.floor(remaining / (1000 * 60));
    if (minutes < 60) {
      return `${minutes}m left`;
    }
    
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m left`;
  };

  const isExpired = (expiresAt: Date): boolean => {
    return currentTime.getTime() > expiresAt.getTime();
  };

  const handleDownload = (item: ConversionHistoryItem) => {
    if (isExpired(item.expiresAt)) {
      toast({
        title: "File expired",
        description: "This file has expired and is no longer available for download.",
        variant: "destructive"
      });
      return;
    }
    onDownload(item);
  };

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Conversion History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No conversions yet</p>
            <p className="text-sm">Your conversion history will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Conversion History
            <Badge variant="secondary" className="text-xs">
              {history.length}
            </Badge>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onClearHistory}
            className="w-full sm:w-auto"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {history.length > 5 ? (
          <ScrollArea className="h-80">
            <div className="space-y-3 pr-4">
              {history.map((item, index) => (
                <HistoryItem
                  key={item.id}
                  item={item}
                  timeRemaining={getTimeRemaining(item.expiresAt)}
                  isExpired={isExpired(item.expiresAt)}
                  onDownload={() => handleDownload(item)}
                  onRemove={() => onRemoveItem(item.id)}
                  showSeparator={index < history.length - 1}
                />
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="space-y-3">
            {history.map((item, index) => (
              <HistoryItem
                key={item.id}
                item={item}
                timeRemaining={getTimeRemaining(item.expiresAt)}
                isExpired={isExpired(item.expiresAt)}
                onDownload={() => handleDownload(item)}
                onRemove={() => onRemoveItem(item.id)}
                showSeparator={index < history.length - 1}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface HistoryItemProps {
  item: ConversionHistoryItem;
  timeRemaining: string;
  isExpired: boolean;
  onDownload: () => void;
  onRemove: () => void;
  showSeparator: boolean;
}

const HistoryItem = ({
  item,
  timeRemaining,
  isExpired,
  onDownload,
  onRemove,
  showSeparator
}: HistoryItemProps) => {
  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-muted/30">
        {/* File Info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0 w-10 h-10 bg-background rounded-lg flex items-center justify-center border">
            <span className="text-lg">
              {getCategoryIcon(item.targetFormat)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">
              {item.originalFileName.split('.')[0]}.{item.targetFormat}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {item.originalFormat.toUpperCase()} → {item.targetFormat.toUpperCase()}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatFileSize(item.fileSize)}
              </span>
            </div>
          </div>
        </div>

        {/* Time Info */}
        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6">
          <div className="text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formatTime(item.convertedAt)}</span>
            </div>
            <div className={`mt-1 ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`}>
              {timeRemaining}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <a
              href={isExpired ? undefined : item.downloadUrl}
              download={isExpired ? undefined : `${item.originalFileName.split('.')[0]}.${item.targetFormat}`}
              onClick={isExpired ? (e) => { e.preventDefault(); onDownload(); } : undefined}
              className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 ${isExpired ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <Download className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Download</span>
            </a>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
      {showSeparator && <Separator className="my-2" />}
    </>
  );
};