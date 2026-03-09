import React, { createContext, useContext, useState, ReactNode } from 'react';
import defaultAreas from '../data/areas.json';
import defaultHotels from '../data/hotels.json';
import defaultTours from '../data/tours.json';

interface DataContextType {
  areas: any[];
  hotels: any[];
  tours: any[];
  updateData: (key: 'areas' | 'hotels' | 'tours', data: any[]) => void;
  resetData: (key: 'areas' | 'hotels' | 'tours') => void;
}

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [areas, setAreas] = useState<any[]>(() => {
    const saved = localStorage.getItem('overnoe_areas');
    return saved ? JSON.parse(saved) : defaultAreas;
  });
  
  const [hotels, setHotels] = useState<any[]>(() => {
    const saved = localStorage.getItem('overnoe_hotels');
    return saved ? JSON.parse(saved) : defaultHotels;
  });
  
  const [tours, setTours] = useState<any[]>(() => {
    const saved = localStorage.getItem('overnoe_tours');
    return saved ? JSON.parse(saved) : defaultTours;
  });

  const updateData = (key: 'areas' | 'hotels' | 'tours', data: any[]) => {
    if (key === 'areas') {
      setAreas(data);
      localStorage.setItem('overnoe_areas', JSON.stringify(data));
    }
    if (key === 'hotels') {
      setHotels(data);
      localStorage.setItem('overnoe_hotels', JSON.stringify(data));
    }
    if (key === 'tours') {
      setTours(data);
      localStorage.setItem('overnoe_tours', JSON.stringify(data));
    }
  };

  const resetData = (key: 'areas' | 'hotels' | 'tours') => {
    if (key === 'areas') {
      setAreas(defaultAreas);
      localStorage.removeItem('overnoe_areas');
    }
    if (key === 'hotels') {
      setHotels(defaultHotels);
      localStorage.removeItem('overnoe_hotels');
    }
    if (key === 'tours') {
      setTours(defaultTours);
      localStorage.removeItem('overnoe_tours');
    }
  };

  return (
    <DataContext.Provider value={{ areas, hotels, tours, updateData, resetData }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
