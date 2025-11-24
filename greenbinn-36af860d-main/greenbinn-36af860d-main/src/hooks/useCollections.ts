import { useState, useEffect } from "react";
import { Collection } from "@/types/bin";

export const useCollections = (binId?: string) => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedCollections = localStorage.getItem("greenbin_collections");
    if (storedCollections) {
      const parsedCollections = JSON.parse(storedCollections).map((c: Collection) => ({
        ...c,
        collectedAt: new Date(c.collectedAt),
      }));
      
      if (binId) {
        setCollections(parsedCollections.filter((c: Collection) => c.binId === binId));
      } else {
        setCollections(parsedCollections);
      }
    }
    setLoading(false);
  }, [binId]);

  const addCollection = (collection: Omit<Collection, "id">) => {
    const newCollection: Collection = {
      ...collection,
      id: Math.random().toString(36).substr(2, 9),
    };

    const storedCollections = localStorage.getItem("greenbin_collections");
    const existingCollections = storedCollections ? JSON.parse(storedCollections) : [];
    const updated = [newCollection, ...existingCollections];
    
    localStorage.setItem("greenbin_collections", JSON.stringify(updated));
    setCollections((prev) => [newCollection, ...prev]);
    
    return newCollection;
  };

  const getRecentCollections = (limit: number = 10) => {
    return collections.slice(0, limit);
  };

  const getCollectionsByDate = (date: Date) => {
    return collections.filter(
      (c) => new Date(c.collectedAt).toDateString() === date.toDateString()
    );
  };

  const getTodayCollections = () => {
    return getCollectionsByDate(new Date());
  };

  return {
    collections,
    loading,
    addCollection,
    getRecentCollections,
    getCollectionsByDate,
    getTodayCollections,
  };
};
