import { useState, useEffect } from "react";
import { Bin, BinType, BinStatus, Collection } from "@/types/bin";
import { useNotifications } from "@/hooks/useNotifications";

const calculateStatus = (fillLevel: number): BinStatus => {
  if (fillLevel >= 90) return "full";
  if (fillLevel >= 70) return "high";
  if (fillLevel >= 40) return "medium";
  if (fillLevel >= 20) return "low";
  return "empty";
};

const generateMockBins = (): Bin[] => {
  const types: BinType[] = ["plastic", "paper", "metal", "organic"];
  const locations = [
    { lat: 40.7128, lng: -74.006, address: "123 Main St" },
    { lat: 40.7589, lng: -73.9851, address: "456 Park Ave" },
    { lat: 40.7614, lng: -73.9776, address: "789 Broadway" },
    { lat: 40.7489, lng: -73.9680, address: "321 5th Ave" },
    { lat: 40.7282, lng: -73.9942, address: "654 Union Sq" },
  ];

  return types.flatMap((type, typeIndex) =>
    locations.map((location, locIndex) => {
      const fillLevel = Math.floor(Math.random() * 100);
      return {
        id: `bin-${typeIndex}-${locIndex}`,
        type,
        fillLevel,
        status: calculateStatus(fillLevel),
        location,
        lastEmptied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        capacity: 120,
      };
    })
  );
};

export const useBins = () => {
  const [bins, setBins] = useState<Bin[]>([]);
  const [loading, setLoading] = useState(true);
  const { sendNotification, permission } = useNotifications();
  const [notifiedBins, setNotifiedBins] = useState<Set<string>>(new Set());

  useEffect(() => {
    const storedBins = localStorage.getItem("greenbin_bins");
    const storedNotified = localStorage.getItem("greenbin_notified");
    
    if (storedBins) {
      const parsedBins = JSON.parse(storedBins);
      setBins(parsedBins.map((bin: Bin) => ({
        ...bin,
        lastEmptied: new Date(bin.lastEmptied),
      })));
    } else {
      const mockBins = generateMockBins();
      setBins(mockBins);
      localStorage.setItem("greenbin_bins", JSON.stringify(mockBins));
    }

    if (storedNotified) {
      setNotifiedBins(new Set(JSON.parse(storedNotified)));
    }
    
    setLoading(false);

    // Simulate real-time updates
    const interval = setInterval(() => {
      setBins((currentBins) => {
        const updated = currentBins.map((bin) => {
          const shouldUpdate = Math.random() > 0.7;
          if (shouldUpdate && bin.fillLevel < 100) {
            const newFillLevel = Math.min(100, bin.fillLevel + Math.floor(Math.random() * 5));
            return {
              ...bin,
              fillLevel: newFillLevel,
              status: calculateStatus(newFillLevel),
            };
          }
          return bin;
        });
        localStorage.setItem("greenbin_bins", JSON.stringify(updated));
        return updated;
      });
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Check for notification triggers
  useEffect(() => {
    if (loading || permission !== "granted") return;

    bins.forEach((bin) => {
      const binKey80 = `${bin.id}-80`;
      const binKey100 = `${bin.id}-100`;

      // Check 80% threshold
      if (bin.fillLevel >= 80 && bin.fillLevel < 100 && !notifiedBins.has(binKey80)) {
        sendNotification(`${bin.type.charAt(0).toUpperCase() + bin.type.slice(1)} Bin Alert`, {
          body: `Bin at ${bin.location.address} is ${bin.fillLevel}% full and needs attention soon.`,
          tag: binKey80,
          requireInteraction: false,
        });
        
        setNotifiedBins((prev) => {
          const updated = new Set(prev).add(binKey80);
          localStorage.setItem("greenbin_notified", JSON.stringify([...updated]));
          return updated;
        });
      }

      // Check 100% threshold
      if (bin.fillLevel === 100 && !notifiedBins.has(binKey100)) {
        sendNotification(`${bin.type.charAt(0).toUpperCase() + bin.type.slice(1)} Bin Full!`, {
          body: `Bin at ${bin.location.address} is completely full and requires immediate collection.`,
          tag: binKey100,
          requireInteraction: true,
        });
        
        setNotifiedBins((prev) => {
          const updated = new Set(prev).add(binKey100);
          localStorage.setItem("greenbin_notified", JSON.stringify([...updated]));
          return updated;
        });
      }
    });
  }, [bins, loading, permission, notifiedBins, sendNotification]);

  const emptyBin = (binId: string, collectorId: string, collectorName: string) => {
    let collectionRecord: Collection | null = null;

    setBins((currentBins) => {
      const bin = currentBins.find((b) => b.id === binId);
      
      if (bin) {
        // Create collection record
        const amount = Math.round((bin.fillLevel / 100) * bin.capacity);
        collectionRecord = {
          id: Math.random().toString(36).substr(2, 9),
          binId: bin.id,
          binType: bin.type,
          collectedAt: new Date(),
          collectorId,
          collectorName,
          amount,
          fillLevelBefore: bin.fillLevel,
          location: bin.location.address,
        };

        // Save collection history
        const storedCollections = localStorage.getItem("greenbin_collections");
        const existingCollections = storedCollections ? JSON.parse(storedCollections) : [];
        localStorage.setItem(
          "greenbin_collections",
          JSON.stringify([collectionRecord, ...existingCollections])
        );
      }

      const updated = currentBins.map((bin) =>
        bin.id === binId
          ? {
              ...bin,
              fillLevel: 0,
              status: "empty" as BinStatus,
              lastEmptied: new Date(),
            }
          : bin
      );
      localStorage.setItem("greenbin_bins", JSON.stringify(updated));
      return updated;
    });

    // Clear notification flags for this bin when emptied
    setNotifiedBins((prev) => {
      const updated = new Set(prev);
      updated.delete(`${binId}-80`);
      updated.delete(`${binId}-100`);
      localStorage.setItem("greenbin_notified", JSON.stringify([...updated]));
      return updated;
    });

    return collectionRecord;
  };

  return { bins, loading, emptyBin };
};
