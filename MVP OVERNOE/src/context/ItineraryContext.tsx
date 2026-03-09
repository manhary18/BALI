import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface GeneralInfo {
  travellerName: string;
  mobileNumber: string;
  startDate: string;
  nights: number;
  adults: number;
  children: number;
  infants: number;
}

export interface HotelSelection {
  id: string;
  areaId: number | null;
  hotelId: number | null;
  roomId: number | null;
  checkIn: string;
  checkOut: string;
}

export interface DailyActivity {
  id: string;
  date: string;
  tourId: number | null;
  lunch: boolean;
  dinner: boolean;
}

export interface ItineraryState {
  generalInfo: GeneralInfo;
  hotels: HotelSelection[];
  activities: DailyActivity[];
  currentStep: number;
}

type Action =
  | { type: 'SET_GENERAL_INFO'; payload: Partial<GeneralInfo> }
  | { type: 'ADD_HOTEL'; payload?: { checkIn?: string; checkOut?: string } }
  | { type: 'UPDATE_HOTEL'; payload: { id: string; data: Partial<HotelSelection> } }
  | { type: 'REMOVE_HOTEL'; payload: string }
  | { type: 'GENERATE_ACTIVITIES' }
  | { type: 'UPDATE_ACTIVITY'; payload: { id: string; data: Partial<DailyActivity> } }
  | { type: 'SET_STEP'; payload: number }
  | { type: 'RESET_ITINERARY' }
  | { type: 'LOAD_ITINERARY'; payload: any };

const initialState: ItineraryState = {
  generalInfo: {
    travellerName: '',
    mobileNumber: '',
    startDate: '',
    nights: 3,
    adults: 2,
    children: 0,
    infants: 0,
  },
  hotels: [
    {
      id: '1',
      areaId: null,
      hotelId: null,
      roomId: null,
      checkIn: '',
      checkOut: '',
    },
  ],
  activities: [],
  currentStep: 1,
};

function generateDates(startDate: string, nights: number): string[] {
  if (!startDate) return [];
  const dates = [];
  const start = new Date(startDate);
  for (let i = 0; i <= nights; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
}

function itineraryReducer(state: ItineraryState, action: Action): ItineraryState {
  switch (action.type) {
    case 'SET_GENERAL_INFO':
      return { ...state, generalInfo: { ...state.generalInfo, ...action.payload } };
    case 'ADD_HOTEL':
      if (state.hotels.length >= 8) return state;
      return {
        ...state,
        hotels: [
          ...state.hotels,
          {
            id: Date.now().toString(),
            areaId: null,
            hotelId: null,
            roomId: null,
            checkIn: action.payload?.checkIn || '',
            checkOut: action.payload?.checkOut || '',
          },
        ],
      };
    case 'UPDATE_HOTEL':
      return {
        ...state,
        hotels: state.hotels.map((h) =>
          h.id === action.payload.id ? { ...h, ...action.payload.data } : h
        ),
      };
    case 'REMOVE_HOTEL':
      return { ...state, hotels: state.hotels.filter((h) => h.id !== action.payload) };
    case 'GENERATE_ACTIVITIES': {
      const dates = generateDates(state.generalInfo.startDate, state.generalInfo.nights);
      const newActivities = dates.map((date, index) => {
        const existing = state.activities.find((a) => a.date === date);
        return (
          existing || {
            id: `day-${index + 1}`,
            date,
            tourId: null,
            lunch: false,
            dinner: false,
          }
        );
      });
      return { ...state, activities: newActivities };
    }
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.map((a) =>
          a.id === action.payload.id ? { ...a, ...action.payload.data } : a
        ),
      };
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    case 'RESET_ITINERARY':
      return initialState;
    case 'LOAD_ITINERARY':
      return { ...action.payload, currentStep: 1 };
    default:
      return state;
  }
}

const ItineraryContext = createContext<{
  state: ItineraryState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export const ItineraryProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(itineraryReducer, initialState);

  return (
    <ItineraryContext.Provider value={{ state, dispatch }}>
      {children}
    </ItineraryContext.Provider>
  );
};

export const useItinerary = () => {
  const context = useContext(ItineraryContext);
  if (!context) {
    throw new Error('useItinerary must be used within an ItineraryProvider');
  }
  return context;
};
