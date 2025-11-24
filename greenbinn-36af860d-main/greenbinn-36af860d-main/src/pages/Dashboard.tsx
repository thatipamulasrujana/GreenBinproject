import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBins } from "@/hooks/useBins";
import { BinCard } from "@/components/BinCard";
import { NotificationPrompt } from "@/components/NotificationPrompt";
import { Button } from "@/components/ui/button";
import { LogOut, Map, BarChart3, Bell } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotifications } from "@/hooks/useNotifications";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { bins, loading } = useBins();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<string>("all");
  const { requestPermission, permission, isSupported } = useNotifications();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const filteredBins = filter === "all" 
    ? bins 
    : bins.filter((bin) => bin.type === filter);

  const alertBins = bins.filter((bin) => bin.status === "full" || bin.status === "high");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading bins...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">GreenBin</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            {isSupported && permission !== "granted" && (
              <Button
                variant="outline"
                size="sm"
                onClick={requestPermission}
                className="gap-2"
              >
                <Bell className="h-4 w-4" />
                Enable Alerts
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate("/map")}>
              <Map className="h-4 w-4 mr-2" />
              Map
            </Button>
            {user?.role === "admin" && (
              <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Admin
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {alertBins.length > 0 && (
          <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <h3 className="font-semibold text-destructive mb-2">
              ⚠️ {alertBins.length} bin(s) need attention
            </h3>
            <p className="text-sm text-muted-foreground">
              These bins are nearly full or full and require collection.
            </p>
          </div>
        )}

        <Tabs value={filter} onValueChange={setFilter} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="plastic">Plastic</TabsTrigger>
            <TabsTrigger value="paper">Paper</TabsTrigger>
            <TabsTrigger value="metal">Metal</TabsTrigger>
            <TabsTrigger value="organic">Organic</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredBins.map((bin) => (
                <BinCard
                  key={bin.id}
                  bin={bin}
                  onClick={() => navigate(`/bin/${bin.id}`)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <NotificationPrompt />
    </div>
  );
};

export default Dashboard;
