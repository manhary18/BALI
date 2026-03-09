import React, { useState, useEffect } from 'react';
import { useItinerary } from '../context/ItineraryContext';
import { useData } from '../context/DataContext';
import { Plus, Trash2, Info, Map, ChevronDown, ChevronUp } from 'lucide-react';
import Select from 'react-select';

export default function HotelSelection() {
  const { state, dispatch } = useItinerary();
  const { areas, hotels: hotelsData } = useData();
  const { hotels, generalInfo } = state;
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const calculateTotalNights = () => {
    let total = 0;
    hotels.forEach(h => {
      if (h.checkIn && h.checkOut) {
        const start = new Date(h.checkIn);
        const end = new Date(h.checkOut);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        total += diffDays;
      }
    });
    return total;
  };

  const totalNights = calculateTotalNights();
  const isNightsValid = totalNights === generalInfo.nights;
  const remainingNights = generalInfo.nights - totalNights;

  // Initialize first hotel with start date if empty
  useEffect(() => {
    if (hotels.length > 0 && !hotels[0].checkIn && generalInfo.startDate) {
      const checkIn = generalInfo.startDate;
      const checkOutDate = new Date(checkIn);
      checkOutDate.setDate(checkOutDate.getDate() + generalInfo.nights);
      const checkOut = checkOutDate.toISOString().split('T')[0];
      
      dispatch({
        type: 'UPDATE_HOTEL',
        payload: { id: hotels[0].id, data: { checkIn, checkOut } }
      });
    }
  }, [generalInfo.startDate, generalInfo.nights, hotels, dispatch]);

  const handleAddHotel = () => {
    const lastHotel = hotels[hotels.length - 1];
    let nextCheckIn = '';
    if (lastHotel && lastHotel.checkOut) {
      nextCheckIn = lastHotel.checkOut;
    } else if (hotels.length === 0) {
      nextCheckIn = generalInfo.startDate;
    }
    
    let nextCheckOut = '';
    if (nextCheckIn && remainingNights > 0) {
      const checkInDate = new Date(nextCheckIn);
      checkInDate.setDate(checkInDate.getDate() + remainingNights);
      nextCheckOut = checkInDate.toISOString().split('T')[0];
    }

    dispatch({ type: 'ADD_HOTEL', payload: { checkIn: nextCheckIn, checkOut: nextCheckOut } });
  };

  const handleRemoveHotel = (id: string) => {
    dispatch({ type: 'REMOVE_HOTEL', payload: id });
  };

  const handleChange = (id: string, field: string, value: any) => {
    dispatch({
      type: 'UPDATE_HOTEL',
      payload: { id, data: { [field]: value } },
    });

    // If checkout date is changed, update the next hotel's checkin date
    if (field === 'checkOut') {
      const index = hotels.findIndex(h => h.id === id);
      if (index !== -1 && index < hotels.length - 1) {
        const nextHotel = hotels[index + 1];
        dispatch({
          type: 'UPDATE_HOTEL',
          payload: { id: nextHotel.id, data: { checkIn: value } }
        });
      }
    }
    
    // If checkin date is changed, update the previous hotel's checkout date
    if (field === 'checkIn') {
      const index = hotels.findIndex(h => h.id === id);
      if (index > 0) {
        const prevHotel = hotels[index - 1];
        dispatch({
          type: 'UPDATE_HOTEL',
          payload: { id: prevHotel.id, data: { checkOut: value } }
        });
      }
    }
  };

  const getBaseRoomRate = (hotel: any) => {
    if (!hotel.rooms || hotel.rooms.length === 0) return 0;
    const rates = hotel.rooms.map((r: any) => {
      const rate = typeof r.room_rate === 'string' ? parseFloat(r.room_rate) : r.room_rate;
      return isNaN(rate) ? 0 : rate;
    });
    return Math.min(...rates);
  };

  const convertToINR = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return 0;
    // Assume USD if less than 10000, else IDR
    if (num < 10000) {
      return num * 93;
    }
    return num / 186;
  };

  const formatCurrency = (amount: string | number) => {
    const inrValue = convertToINR(amount);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inrValue);
  };

  const customStyles = {
    control: (base: any) => ({
      ...base,
      padding: '2px',
      borderColor: 'rgba(15, 76, 129, 0.2)',
      borderRadius: '0.5rem',
      boxShadow: 'none',
      '&:hover': {
        borderColor: 'rgba(15, 76, 129, 0.4)'
      }
    })
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#0F4C81]/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-[#0F4C81] font-heading">Hotel Selection</h2>
          <div className={`px-4 py-2 rounded-lg font-medium ${isNightsValid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            Total Nights: {totalNights} / {generalInfo.nights}
          </div>
        </div>

        {/* Destination Guide */}
        <div className="mb-6 border border-[#0F4C81]/20 rounded-xl overflow-hidden">
          <button
            onClick={() => setIsGuideOpen(!isGuideOpen)}
            className="w-full flex items-center justify-between p-4 bg-[#0F4C81]/5 hover:bg-[#0F4C81]/10 transition-colors"
          >
            <div className="flex items-center gap-2 text-[#0F4C81] font-semibold">
              <Map size={20} />
              <span>Bali Destination Guide</span>
            </div>
            {isGuideOpen ? <ChevronUp size={20} className="text-[#0F4C81]" /> : <ChevronDown size={20} className="text-[#0F4C81]" />}
          </button>
          
          {isGuideOpen && (
            <div className="p-5 bg-white text-sm text-gray-700 space-y-4 border-t border-[#0F4C81]/10">
              <p>
                <strong>Welcome to the Bali Itinerary Builder!</strong> Here is a quick guide to help you curate the perfect trip:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Kuta / Seminyak / Legian:</strong> Best for nightlife, shopping, and vibrant beaches. Great for first-timers and younger crowds.</li>
                <li><strong>Ubud:</strong> The cultural heart of Bali. Ideal for nature lovers, yoga, rice terraces, and art markets. Usually recommended for 2-3 nights.</li>
                <li><strong>Nusa Dua:</strong> Known for luxury resorts, clean beaches, and family-friendly environments. Perfect for a relaxing end to the trip.</li>
                <li><strong>Uluwatu / Jimbaran:</strong> Famous for stunning cliffside views, surfing, and seafood dinners on the beach.</li>
                <li><strong>Sanur:</strong> A quieter beach town with a relaxed vibe, great for older couples or families with young children.</li>
              </ul>
              <p className="mt-2 text-blue-800 bg-blue-50 p-3 rounded-lg border border-blue-100">
                <strong>Pro Tip:</strong> A classic 6-night itinerary often splits time between the cultural north (e.g., 2 nights in Ubud) and the beachside south (e.g., 4 nights in Seminyak or Nusa Dua).
              </p>
            </div>
          )}
        </div>

        {remainingNights > 0 && hotels.length > 0 && hotels[0].checkIn && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
            <p className="text-blue-800 font-medium">
              You have {remainingNights} night{remainingNights > 1 ? 's' : ''} remaining to allocate.
            </p>
            <button
              onClick={handleAddHotel}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Add Hotel for Remaining Nights
            </button>
          </div>
        )}

        <div className="space-y-6">
          {hotels.map((hotel, index) => {
            const availableHotels = hotelsData.filter(h => h.area_id === hotel.areaId);
            const selectedHotel = hotelsData.find(h => h.id === hotel.hotelId);
            const selectedRoom = selectedHotel?.rooms?.find((r: any) => r.id === hotel.roomId);

            const hotelOptions = availableHotels.map(h => {
              const baseRate = getBaseRoomRate(h);
              const rateText = baseRate > 0 ? ` - From ${formatCurrency(baseRate)}/night` : '';
              return {
                value: h.id,
                label: `${h.hotel_name}${rateText}`
              };
            });

            return (
              <div key={hotel.id} className="p-6 border border-[#0F4C81]/20 rounded-xl bg-[#FFF7E6]/30 relative">
                {hotels.length > 1 && (
                  <button
                    onClick={() => handleRemoveHotel(hotel.id)}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
                
                <h3 className="text-lg font-semibold text-[#1F1D1D] mb-4 font-heading">Stay {index + 1}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-[#1F1D1D] mb-2 font-body">
                      Area
                      <div className="group relative flex items-center">
                        <Info size={14} className="text-gray-400 cursor-help hover:text-[#0F4C81] transition-colors" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 text-center pointer-events-none">
                          Select the region in Bali where you want to stay.
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </label>
                    <select
                      value={hotel.areaId || ''}
                      onChange={(e) => handleChange(hotel.id, 'areaId', parseInt(e.target.value))}
                      className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] outline-none bg-white"
                    >
                      <option value="">Select Area</option>
                      {areas.map(area => (
                        <option key={area.id} value={area.id}>{area.area_name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-[#1F1D1D] mb-2 font-body">
                      Hotel
                      <div className="group relative flex items-center">
                        <Info size={14} className="text-gray-400 cursor-help hover:text-[#0F4C81] transition-colors" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 text-center pointer-events-none">
                          Choose a specific hotel from the selected area.
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </label>
                    <Select
                      options={hotelOptions}
                      value={hotelOptions.find(opt => opt.value === hotel.hotelId) || null}
                      onChange={(selectedOption) => handleChange(hotel.id, 'hotelId', selectedOption ? selectedOption.value : null)}
                      isDisabled={!hotel.areaId}
                      placeholder="Search hotel..."
                      styles={customStyles}
                      isClearable
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-[#1F1D1D] mb-2 font-body">
                      Room Category
                      <div className="group relative flex items-center">
                        <Info size={14} className="text-gray-400 cursor-help hover:text-[#0F4C81] transition-colors" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 text-center pointer-events-none">
                          Select the type of room you prefer for this stay.
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </label>
                    <select
                      value={hotel.roomId || ''}
                      onChange={(e) => handleChange(hotel.id, 'roomId', parseInt(e.target.value))}
                      disabled={!hotel.hotelId}
                      className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] outline-none bg-white disabled:opacity-50"
                    >
                      <option value="">Select Room</option>
                      {selectedHotel?.rooms?.map((r: any) => (
                        <option key={r.id} value={r.id}>
                          {r.room_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Check In</label>
                      <input
                        type="date"
                        value={hotel.checkIn}
                        onChange={(e) => handleChange(hotel.id, 'checkIn', e.target.value)}
                        className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] outline-none bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Check Out</label>
                      <input
                        type="date"
                        value={hotel.checkOut}
                        onChange={(e) => handleChange(hotel.id, 'checkOut', e.target.value)}
                        className="w-full p-3 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] outline-none bg-white"
                      />
                    </div>
                  </div>
                </div>

                {selectedHotel && selectedHotel.description && (
                  <div className="mt-4 p-4 bg-white rounded-lg border border-[#A7D5F2]/50">
                    <h4 className="font-semibold text-[#0F4C81] mb-2">Hotel Inclusions</h4>
                    <div 
                      className="text-sm text-gray-600 prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: selectedHotel.description }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {hotels.length < 8 && remainingNights <= 0 && (
          <button
            onClick={handleAddHotel}
            className="mt-6 flex items-center gap-2 text-[#0F4C81] font-medium hover:text-opacity-80 transition-colors"
          >
            <Plus size={20} /> Add Another Stay
          </button>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => dispatch({ type: 'SET_STEP', payload: 1 })}
          className="px-8 py-3 rounded-lg font-medium border border-[#0F4C81] text-[#0F4C81] hover:bg-[#0F4C81]/5 transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_STEP', payload: 3 })}
          disabled={!isNightsValid}
          className="bg-[#0F4C81] text-white px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Step
        </button>
      </div>
    </div>
  );
}
