import React, { createContext, useContext, useState, ReactNode } from 'react';
import { PLANS } from '../lib/mock-data';

interface UserData {
  name: string;
  phone: string;
  platform: string;
  city: string;
  zone: string;
  weeklyEarnings: number;
  selectedPlan: string;
}

interface DisruptionState {
  dcs: number; // Disruption Condition Score (0-100)
  status: 'safe' | 'risk' | 'triggered';
  rainfall: number;
  aqi: number;
  orderDrop: number;
}

interface AppContextType {
  userData: UserData | null;
  setUserData: (data: UserData | null) => void;
  disruptionState: DisruptionState;
  setDisruptionState: (state: DisruptionState) => void;
  isOnboarded: boolean;
  setIsOnboarded: (value: boolean) => void;
  toggleDisruptionDemo: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData | null>({
    name: 'Ravi Kumar',
    phone: '+91 98765 43210',
    platform: 'swiggy',
    city: 'chennai',
    zone: 't-nagar',
    weeklyEarnings: 5000,
    selectedPlan: 'standard',
  });

  const [isOnboarded, setIsOnboarded] = useState(true);

  const [disruptionState, setDisruptionState] = useState<DisruptionState>({
    dcs: 35,
    status: 'safe',
    rainfall: 2,
    aqi: 85,
    orderDrop: 5,
  });

  // Demo function to cycle through disruption states
  const toggleDisruptionDemo = () => {
    setDisruptionState((prev) => {
      if (prev.status === 'safe') {
        return {
          dcs: 65,
          status: 'risk',
          rainfall: 25,
          aqi: 245,
          orderDrop: 35,
        };
      } else if (prev.status === 'risk') {
        return {
          dcs: 85,
          status: 'triggered',
          rainfall: 65,
          aqi: 385,
          orderDrop: 72,
        };
      } else {
        return {
          dcs: 35,
          status: 'safe',
          rainfall: 2,
          aqi: 85,
          orderDrop: 5,
        };
      }
    });
  };

  return (
    <AppContext.Provider
      value={{
        userData,
        setUserData,
        disruptionState,
        setDisruptionState,
        isOnboarded,
        setIsOnboarded,
        toggleDisruptionDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
