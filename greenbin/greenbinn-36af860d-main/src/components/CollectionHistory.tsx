import { Collection } from "@/types/bin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Droplets } from "lucide-react";
import { format } from "date-fns";

interface CollectionHistoryProps {
  collections: Collection[];
  showBinType?: boolean;
}

const binTypeLabels = {
  plastic: "Plastic",
  paper: "Paper",
  metal: "Metal",
  organic: "Organic",
};

export const CollectionHistory = ({ collections, showBinType = false }: CollectionHistoryProps) => {
  if (collections.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No collection history yet
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {collections.map((collection) => (
        <Card key={collection.id} className="overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">
                {showBinType && (
                  <span className="capitalize">{binTypeLabels[collection.binType]} Bin - </span>
                )}
                Collection #{collection.id.slice(0, 6)}
              </CardTitle>
              <Badge variant="secondary" className="gap-1">
                <Droplets className="h-3 w-3" />
                {collection.amount}L
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span>
                {format(new Date(collection.collectedAt), "PPP 'at' p")}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4 flex-shrink-0" />
              <span>{collection.collectorName}</span>
            </div>
            {showBinType && collection.location && (
              <div className="text-xs text-muted-foreground pt-1 border-t">
                {collection.location}
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-xs text-muted-foreground">Fill level before</span>
              <span className="text-xs font-medium">{collection.fillLevelBefore}%</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
