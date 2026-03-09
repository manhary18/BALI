import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ItineraryProvider, useItinerary } from './context/ItineraryContext';
import { DataProvider } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import GeneralInfo from './components/GeneralInfo';
import HotelSelection from './components/HotelSelection';
import DailyActivityBuilder from './components/DailyActivityBuilder';
import QuotationPreview from './components/QuotationPreview';
import AdminPortal from './components/AdminPortal';
import Login from './components/Login';
import { Plane, LogOut } from 'lucide-react';

function Builder() {
  const { state } = useItinerary();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#FFF7E6] font-body">
      <header className="bg-[#0F4C81] text-white py-6 shadow-md print:hidden">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Plane size={32} className="text-[#A7D5F2]" />
            <div>
              <h1 className="text-2xl font-bold font-heading tracking-wider">Trip Planner</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {user?.role === 'admin' ? (
              <>
                <span className="text-sm font-medium">Hi, Admin</span>
                <button
                  onClick={() => {
                    logout();
                    window.location.href = '/login';
                  }}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors font-medium"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => window.location.href = '/login'}
                className="text-sm font-medium hover:text-[#A7D5F2] transition-colors"
              >
                Admin Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Progress Bar */}
        <div className="mb-8 flex justify-between items-center relative print:hidden">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[#0F4C81]/20 -z-10 rounded-full"></div>
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                state.currentStep === step
                  ? 'bg-[#0F4C81] text-white ring-4 ring-[#A7D5F2] scale-110 shadow-lg'
                  : state.currentStep > step
                  ? 'bg-[#0F4C81] text-white'
                  : 'bg-white text-[#0F4C81] border-2 border-[#0F4C81]/20'
              }`}
            >
              {step}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="transition-all duration-300">
          {state.currentStep === 1 && <GeneralInfo />}
          {state.currentStep === 2 && <HotelSelection />}
          {state.currentStep === 3 && <DailyActivityBuilder />}
          {state.currentStep === 4 && <QuotationPreview />}
        </div>
      </main>
    </div>
  );
}

function AdminRoute() {
  const { user, logout } = useAuth();
  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" />;
  }
  return (
    <div className="min-h-screen bg-[#FFF7E6] font-body">
      <header className="bg-[#0F4C81] text-white py-6 shadow-md print:hidden">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Plane size={32} className="text-[#A7D5F2]" />
            <div>
              <h1 className="text-2xl font-bold font-heading tracking-wider">Trip Planner</h1>
              <p className="text-sm text-[#A7D5F2] font-medium">Admin Portal</p>
            </div>
          </div>
          
          <button
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors font-medium"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <AdminPortal />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ItineraryProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/builder" element={<Builder />} />
              <Route path="/admin" element={<AdminRoute />} />
              <Route path="/" element={<Navigate to="/builder" />} />
            </Routes>
          </Router>
        </ItineraryProvider>
      </DataProvider>
    </AuthProvider>
  );
}
