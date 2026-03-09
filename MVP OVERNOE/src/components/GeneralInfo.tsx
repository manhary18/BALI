import React from 'react';
import { useItinerary } from '../context/ItineraryContext';

export default function GeneralInfo() {
  const { state, dispatch } = useItinerary();
  const { generalInfo } = state;
  const [mobileError, setMobileError] = React.useState('');

  const validateMobile = (value: string) => {
    const phoneRegex = /^\+?[0-9]{7,15}$/;
    if (!value) {
      setMobileError('Mobile number is required');
      return false;
    }
    if (!phoneRegex.test(value)) {
      setMobileError('Invalid mobile number format (e.g., +1234567890)');
      return false;
    }
    setMobileError('');
    return true;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'mobileNumber') {
      validateMobile(value);
    }

    dispatch({
      type: 'SET_GENERAL_INFO',
      payload: {
        [name]: name === 'travellerName' || name === 'mobileNumber' || name === 'startDate' ? value : parseInt(value) || 0,
      },
    });
  };

  const handleNext = () => {
    if (!validateMobile(generalInfo.mobileNumber)) {
      return;
    }
    dispatch({ type: 'GENERATE_ACTIVITIES' });
    dispatch({ type: 'SET_STEP', payload: 2 });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#0F4C81]/10">
      <h2 className="text-2xl font-bold text-[#0F4C81] mb-6 font-heading">General Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Traveller Name *</label>
          <input
            type="text"
            name="travellerName"
            value={generalInfo.travellerName}
            onChange={handleChange}
            className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
            placeholder="Enter traveller name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Mobile Number *</label>
          <input
            type="tel"
            name="mobileNumber"
            value={generalInfo.mobileNumber}
            onChange={handleChange}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors ${
              mobileError ? 'border-red-500' : 'border-[#0F4C81]/20'
            }`}
            placeholder="Enter mobile number (e.g., +1234567890)"
          />
          {mobileError && (
            <p className="text-red-500 text-sm mt-1">{mobileError}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Start Date *</label>
          <input
            type="date"
            name="startDate"
            value={generalInfo.startDate}
            onChange={handleChange}
            className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Number of Nights</label>
          <input
            type="number"
            name="nights"
            min="1"
            value={generalInfo.nights}
            onChange={handleChange}
            className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Adults</label>
            <input
              type="number"
              name="adults"
              min="1"
              value={generalInfo.adults}
              onChange={handleChange}
              className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Children</label>
            <input
              type="number"
              name="children"
              min="0"
              value={generalInfo.children}
              onChange={handleChange}
              className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Infants</label>
            <input
              type="number"
              name="infants"
              min="0"
              value={generalInfo.infants}
              onChange={handleChange}
              className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleNext}
          disabled={!generalInfo.travellerName || !generalInfo.mobileNumber || !generalInfo.startDate || !!mobileError}
          className="bg-[#0F4C81] text-white px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Step
        </button>
      </div>
    </div>
  );
}
