import { Bin } from "@/types/bin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trash2, MapPin, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface BinCardProps {
  bin: Bin;
  onClick?: () => void;
}

const binTypeLabels = {
  plastic: "Plastic",
  paper: "Paper",
  metal: "Metal",
  organic: "Organic",
};

const binTypeColors = {
  plastic: "text-bin-plastic",
  paper: "text-bin-paper",
  metal: "text-bin-metal",
  organic: "text-bin-organic",
};

const statusColors = {
  empty: "text-success",
  low: "text-success",
  medium: "text-warning",
  high: "text-warning",
  full: "text-destructive",
};

export const BinCard = ({ bin, onClick }: BinCardProps) => {
  return (
    <Card className="cursor-pointer transition-all hover:shadow-lg" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trash2 className={cn("h-5 w-5", binTypeColors[bin.type])} />
            {binTypeLabels[bin.type]}
          </CardTitle>
          <Badge
            variant={bin.status === "full" || bin.status === "high" ? "destructive" : "secondary"}
            className="capitalize"
          >
            {bin.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Fill Level</span>
            <span className={cn("font-medium", statusColors[bin.status])}>{bin.fillLevel}%</span>
          </div>
          <Progress value={bin.fillLevel} className="h-2" />
        </div>

        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span className="line-clamp-1">{bin.location.address}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 flex-shrink-0" />
          <span>Last emptied: {new Date(bin.lastEmptied).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Card>
  );
};
