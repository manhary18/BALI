import React from 'react';
import { useItinerary } from '../context/ItineraryContext';
import { useData } from '../context/DataContext';
import { AlertTriangle, Info } from 'lucide-react';
import Select from 'react-select';

export default function DailyActivityBuilder() {
  const { state, dispatch } = useItinerary();
  const { tours: toursData } = useData();
  const { activities } = state;

  const handleChange = (id: string, field: string, value: any) => {
    dispatch({
      type: 'UPDATE_ACTIVITY',
      payload: { id, data: { [field]: value } },
    });
  };

  const getTourWarnings = (tourId: number | null) => {
    if (!tourId) return [];
    const tour = toursData.find(t => t.id === tourId);
    if (!tour) return [];

    const warnings = [];
    if (tour.pregnant_women === 0) warnings.push('Not suitable for pregnant women');
    if (tour.heart_disease === 0) warnings.push('Not suitable for people with heart disease');
    return warnings;
  };

  const getTourTips = (tourId: number | null) => {
    if (!tourId) return [];
    const tour = toursData.find(t => t.id === tourId);
    if (!tour) return [];

    const tips = [];
    if (tour.comfortable_footwear === 1) tips.push('Wear comfortable footwear');
    return tips;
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

  const getTourOptionsForDay = (index: number, totalDays: number) => {
    let filteredTours = toursData;
    
    if (index === 0) {
      // Day 1: Only show tours with 'arrival' in title
      const arrivalTours = toursData.filter(t => t.title.toLowerCase().includes('arrival'));
      if (arrivalTours.length > 0) {
        filteredTours = arrivalTours;
      }
    } else if (index === totalDays - 1) {
      // Last Day: Only show tours with 'departure' in title
      const departureTours = toursData.filter(t => t.title.toLowerCase().includes('departure'));
      if (departureTours.length > 0) {
        filteredTours = departureTours;
      }
    }

    return filteredTours.map(tour => ({
      value: tour.id,
      label: `${tour.id} - ${tour.title}`
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#0F4C81]/10">
        <h2 className="text-2xl font-bold text-[#0F4C81] font-heading mb-6">Daily Itinerary</h2>

        <div className="space-y-6">
          {activities.map((activity, index) => {
            const warnings = getTourWarnings(activity.tourId);
            const tips = getTourTips(activity.tourId);
            const selectedTour = toursData.find(t => t.id === activity.tourId);
            const currentTourOptions = getTourOptionsForDay(index, activities.length);

            return (
              <div key={activity.id} className="p-6 border border-[#0F4C81]/20 rounded-xl bg-[#FFF7E6]/30">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[#1F1D1D] font-heading">
                    Day {index + 1} - {new Date(activity.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-8">
                    <label className="block text-sm font-medium text-[#1F1D1D] mb-2 font-body">Select Tour / Activity</label>
                    <Select
                      options={currentTourOptions}
                      value={currentTourOptions.find(opt => opt.value === activity.tourId) || null}
                      onChange={(selectedOption) => handleChange(activity.id, 'tourId', selectedOption ? selectedOption.value : null)}
                      placeholder="Search activity by name or ID..."
                      styles={customStyles}
                      isClearable
                    />
                  </div>

                  <div className="md:col-span-4 flex items-end gap-4 pb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activity.lunch}
                        onChange={(e) => handleChange(activity.id, 'lunch', e.target.checked)}
                        className="w-5 h-5 rounded border-[#0F4C81]/20 text-[#0F4C81] focus:ring-[#A7D5F2]"
                      />
                      <span className="text-sm font-medium text-[#1F1D1D]">Add Lunch</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activity.dinner}
                        onChange={(e) => handleChange(activity.id, 'dinner', e.target.checked)}
                        className="w-5 h-5 rounded border-[#0F4C81]/20 text-[#0F4C81] focus:ring-[#A7D5F2]"
                      />
                      <span className="text-sm font-medium text-[#1F1D1D]">Add Dinner</span>
                    </label>
                  </div>
                </div>

                {selectedTour && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {warnings.length > 0 && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                        <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                        <div>
                          <p className="text-sm font-semibold text-red-800 mb-1">Safety Warnings</p>
                          <ul className="text-sm text-red-700 list-disc list-inside pl-4">
                            {warnings.map((w, i) => <li key={i}>{w}</li>)}
                          </ul>
                        </div>
                      </div>
                    )}
                    
                    {tips.length > 0 && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
                        <Info className="text-blue-500 shrink-0 mt-0.5" size={18} />
                        <div>
                          <p className="text-sm font-semibold text-blue-800 mb-1">What to Bring</p>
                          <ul className="text-sm text-blue-700 list-disc list-inside pl-4">
                            {tips.map((t, i) => <li key={i}>{t}</li>)}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => dispatch({ type: 'SET_STEP', payload: 2 })}
          className="px-8 py-3 rounded-lg font-medium border border-[#0F4C81] text-[#0F4C81] hover:bg-[#0F4C81]/5 transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_STEP', payload: 4 })}
          className="bg-[#0F4C81] text-white px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition-colors"
        >
          Generate Quotation
        </button>
      </div>
    </div>
  );
}
