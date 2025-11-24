import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBins } from "@/hooks/useBins";
import { useCollections } from "@/hooks/useCollections";
import { CollectionHistory } from "@/components/CollectionHistory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trash2, CheckCircle2, AlertCircle, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Admin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bins, emptyBin } = useBins();
  const { collections, getTodayCollections } = useCollections();
  const { toast } = useToast();

  if (user?.role !== "admin") {
    navigate("/dashboard");
    return null;
  }

  const fullBins = bins.filter((bin) => bin.status === "full" || bin.status === "high");
  const todayCollections = getTodayCollections();

  const handleCollect = (binId: string, binType: string) => {
    if (!user) return;
    
    emptyBin(binId, user.id, user.name);
    toast({
      title: "Collection Recorded",
      description: `${binType} bin has been emptied and added to collection history.`,
    });
  };

  const totalCapacity = bins.reduce((sum, bin) => sum + bin.capacity, 0);
  const totalFilled = bins.reduce((sum, bin) => sum + (bin.capacity * bin.fillLevel) / 100, 0);
  const avgFillLevel = Math.round((totalFilled / totalCapacity) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
          </div>
          <p className="text-sm text-muted-foreground">{user?.name}</p>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Bins</CardTitle>
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bins.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Across all types</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Need Collection</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{fullBins.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Full or nearly full bins</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Today's Collections</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{todayCollections.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Bins emptied today</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Average Fill Level</span>
                  <span className="text-sm font-medium">{avgFillLevel}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all"
                    style={{ width: `${avgFillLevel}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 pt-4">
                {["plastic", "paper", "metal", "organic"].map((type) => {
                  const typeBins = bins.filter((b) => b.type === type);
                  const typeAvg = Math.round(
                    typeBins.reduce((sum, b) => sum + b.fillLevel, 0) / typeBins.length
                  );
                  return (
                    <div key={type} className="text-center">
                      <p className="text-2xl font-bold text-primary">{typeAvg}%</p>
                      <p className="text-xs text-muted-foreground capitalize">{type}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Active Collections</TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              History ({collections.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            <Card>
              <CardHeader>
                <CardTitle>Bins Requiring Collection</CardTitle>
              </CardHeader>
              <CardContent>
                {fullBins.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    All bins are within normal levels
                  </p>
                ) : (
                  <div className="space-y-3">
                    {fullBins.map((bin) => (
                      <div
                        key={bin.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-medium capitalize">{bin.type} Bin</p>
                            <Badge variant="destructive" className="capitalize">
                              {bin.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{bin.location.address}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {bin.fillLevel}% filled ({Math.round((bin.fillLevel / 100) * bin.capacity)}L)
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleCollect(bin.id, bin.type)}
                        >
                          Mark Collected
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Recent Collections</CardTitle>
              </CardHeader>
              <CardContent>
                <CollectionHistory collections={collections.slice(0, 20)} showBinType />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
