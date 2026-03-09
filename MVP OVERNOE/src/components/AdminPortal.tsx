import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Upload, RefreshCw, CheckCircle2, AlertCircle, FileText, Search } from 'lucide-react';
import DataEditor from './DataEditor';

export default function AdminPortal() {
  const { areas, hotels, tours, updateData, resetData } = useData();
  const [status, setStatus] = useState<{ type: string; message: string } | null>(null);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchItineraries = async () => {
      try {
        const response = await fetch('/api/itineraries');
        if (response.ok) {
          const data = await response.json();
          setItineraries(data);
        }
      } catch (error) {
        console.error('Failed to fetch itineraries', error);
      }
    };
    fetchItineraries();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, key: 'areas' | 'hotels' | 'tours') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!Array.isArray(json)) {
          throw new Error('Uploaded data must be a JSON array.');
        }
        updateData(key, json);
        setStatus({ type: 'success', message: `Successfully updated ${key} data!` });
        setTimeout(() => setStatus(null), 3000);
      } catch (error) {
        setStatus({ type: 'error', message: `Error parsing JSON for ${key}: ${(error as Error).message}` });
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleReset = (key: 'areas' | 'hotels' | 'tours') => {
    if (window.confirm(`Are you sure you want to reset ${key} to default data?`)) {
      resetData(key);
      setStatus({ type: 'success', message: `Successfully reset ${key} to default data!` });
      setTimeout(() => setStatus(null), 3000);
    }
  };

  const handleDeleteItinerary = async (id: string) => {
    if (window.confirm(`Are you sure you want to delete itinerary ${id}?`)) {
      try {
        const response = await fetch(`/api/itineraries/${id}`, { method: 'DELETE' });
        if (response.ok) {
          setItineraries(itineraries.filter(i => i.id !== id));
          setStatus({ type: 'success', message: `Successfully deleted itinerary ${id}` });
          setTimeout(() => setStatus(null), 3000);
        }
      } catch (error) {
        console.error('Failed to delete itinerary', error);
      }
    }
  };

  const filteredItineraries = itineraries.filter(i => 
    i.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.data?.generalInfo?.travellerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.data?.generalInfo?.mobileNumber || '').includes(searchTerm)
  );

  const DataSection = ({ title, count, dataKey }: { title: string, count: number, dataKey: 'areas' | 'hotels' | 'tours' }) => (
    <div className="p-6 border border-[#0F4C81]/20 rounded-xl bg-white shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-bold text-[#0F4C81] font-heading">{title}</h3>
          <p className="text-sm text-gray-500">Currently loaded: {count} items</p>
        </div>
        <button
          onClick={() => handleReset(dataKey)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#0F4C81] transition-colors"
        >
          <RefreshCw size={16} /> Reset to Default
        </button>
      </div>
      
      <div className="relative">
        <input
          type="file"
          accept=".json"
          onChange={(e) => handleFileUpload(e, dataKey)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex items-center justify-center gap-3 p-8 border-2 border-dashed border-[#A7D5F2] rounded-lg bg-[#FFF7E6]/30 hover:bg-[#FFF7E6] transition-colors">
          <Upload className="text-[#0F4C81]" size={24} />
          <span className="font-medium text-[#0F4C81]">Click or drag JSON file to upload</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#0F4C81] font-heading">Admin Data Portal</h2>
        <p className="text-gray-600 mt-2">Upload custom JSON files to update the application's database. Changes are saved to your browser's local storage.</p>
      </div>

      {status && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-medium">{status.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DataSection title="Areas Data" count={areas.length} dataKey="areas" />
        <DataSection title="Hotels Data" count={hotels.length} dataKey="hotels" />
        <DataSection title="Tours Data" count={tours.length} dataKey="tours" />
      </div>

      <DataEditor />

      <div className="mt-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <FileText className="text-[#0F4C81]" size={28} />
            <h2 className="text-2xl font-bold text-[#0F4C81] font-heading">Generated Itineraries</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by Quotation ID, Name, or Mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-[#0F4C81]/20 rounded-lg focus:ring-2 focus:ring-[#A7D5F2] focus:border-[#0F4C81] outline-none w-full md:w-80"
            />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-[#0F4C81]/10 overflow-hidden">
          {filteredItineraries.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No itineraries found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFF7E6] border-b border-[#0F4C81]/10">
                    <th className="p-4 font-semibold text-[#0F4C81]">Quotation ID</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Traveller Name</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Mobile Number</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Travel Date</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Nights</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Guests</th>
                    <th className="p-4 font-semibold text-[#0F4C81]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItineraries.map((itinerary, index) => {
                    const prefs = itinerary.data?.generalInfo;

                    return (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-gray-800 font-medium">{itinerary.id}</td>
                        <td className="p-4 text-gray-800 font-medium">{prefs?.travellerName || '-'}</td>
                        <td className="p-4 text-gray-600">{prefs?.mobileNumber || '-'}</td>
                        <td className="p-4 text-gray-600">
                          {prefs?.startDate ? new Date(prefs.startDate).toLocaleDateString() : '-'}
                        </td>
                        <td className="p-4 text-gray-600">
                          {prefs?.nights || '-'}
                        </td>
                        <td className="p-4 text-gray-600">
                          {prefs ? `${prefs.adults}A, ${prefs.children}C, ${prefs.infants}I` : '-'}
                        </td>
                        <td className="p-4">
                          <button 
                            onClick={() => handleDeleteItinerary(itinerary.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
