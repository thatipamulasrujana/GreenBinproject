import { useParams, useNavigate } from "react-router-dom";
import { useBins } from "@/hooks/useBins";
import { useCollections } from "@/hooks/useCollections";
import { CollectionHistory } from "@/components/CollectionHistory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, MapPin, Calendar, Gauge, Package, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const BinDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bins } = useBins();
  const { collections, loading: collectionsLoading } = useCollections(id);
  
  const bin = bins.find((b) => b.id === id);

  if (!bin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Bin not found</p>
          <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container py-8 max-w-2xl">
        <Tabs defaultValue="details" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              History ({collections.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl capitalize">{bin.type} Bin</CardTitle>
                  <Badge
                    variant={bin.status === "full" || bin.status === "high" ? "destructive" : "secondary"}
                    className="capitalize text-base px-4 py-1"
                  >
                    {bin.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-lg">
                    <span className="text-muted-foreground">Fill Level</span>
                    <span className="font-bold text-primary">{bin.fillLevel}%</span>
                  </div>
                  <Progress value={bin.fillLevel} className="h-3" />
                </div>

                <div className="grid gap-4">
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{bin.location.address}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {bin.location.lat.toFixed(4)}, {bin.location.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <Calendar className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Last Emptied</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(bin.lastEmptied).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <Package className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Capacity</p>
                      <p className="text-sm text-muted-foreground">
                        {bin.capacity} liters ({Math.round((bin.fillLevel / 100) * bin.capacity)} / {bin.capacity} L)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <Gauge className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Status</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {bin.status} - {bin.fillLevel >= 70 ? "Needs attention soon" : "Normal operation"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <History className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Total Collections</p>
                      <p className="text-sm text-muted-foreground">
                        {collections.length} collection{collections.length !== 1 ? "s" : ""} recorded
                      </p>
                    </div>
                  </div>
                </div>

                <Button className="w-full" onClick={() => navigate("/map")}>
                  View on Map
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Collection History</CardTitle>
                </CardHeader>
                <CardContent>
                  {collectionsLoading ? (
                    <p className="text-center text-muted-foreground">Loading history...</p>
                  ) : (
                    <CollectionHistory collections={collections} />
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default BinDetail;
