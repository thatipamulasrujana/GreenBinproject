import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBins } from "@/hooks/useBins";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Navigation } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const MapView = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bins } = useBins();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-bold">Bin Map</h1>
          </div>
          <p className="text-sm text-muted-foreground">{user?.name}</p>
        </div>
      </header>

      <main className="container py-6">
        <Card className="p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Navigation className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold">Your Location</h3>
              <p className="text-sm text-muted-foreground">New York, NY</p>
            </div>
          </div>
          <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center">
            <p className="text-muted-foreground">
              Map view with bin locations would appear here
            </p>
          </div>
        </Card>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg">Nearby Bins</h3>
          {bins.slice(0, 8).map((bin) => (
            <Card
              key={bin.id}
              className="p-4 cursor-pointer transition-all hover:shadow-md"
              onClick={() => navigate(`/bin/${bin.id}`)}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium capitalize">{bin.type} Bin</p>
                    <Badge
                      variant={bin.status === "full" || bin.status === "high" ? "destructive" : "secondary"}
                      className="capitalize"
                    >
                      {bin.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{bin.location.address}</p>
                  <p className="text-xs text-muted-foreground">~{(Math.random() * 2).toFixed(1)} km away</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">{bin.fillLevel}%</p>
                  <p className="text-xs text-muted-foreground">filled</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
};

export default MapView;
