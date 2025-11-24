import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, X } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";

export const NotificationPrompt = () => {
  const [show, setShow] = useState(false);
  const { permission, requestPermission, isSupported } = useNotifications();

  useEffect(() => {
    // Show prompt if notifications are supported and permission not yet decided
    const dismissed = localStorage.getItem("notification_prompt_dismissed");
    if (isSupported && permission === "default" && !dismissed) {
      // Show after a short delay
      const timer = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [permission, isSupported]);

  const handleEnable = async () => {
    await requestPermission();
    setShow(false);
  };

  const handleDismiss = () => {
    localStorage.setItem("notification_prompt_dismissed", "true");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-in slide-in-from-bottom-4">
      <Card className="border-primary shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">Enable Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Get alerts when bins need collection
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 flex-shrink-0"
                  onClick={handleDismiss}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleEnable}>
                  Enable
                </Button>
                <Button size="sm" variant="outline" onClick={handleDismiss}>
                  Not now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
