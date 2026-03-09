import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export default function DataEditor() {
  const { areas, hotels, tours, updateData } = useData();
  const [activeTab, setActiveTab] = useState<'areas' | 'hotels' | 'tours'>('areas');

  return (
    <div className="mt-12 bg-white rounded-xl shadow-sm border border-[#0F4C81]/10 overflow-hidden">
      <div className="flex border-b border-[#0F4C81]/10">
        {(['areas', 'hotels', 'tours'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 font-medium text-center capitalize transition-colors ${
              activeTab === tab
                ? 'bg-[#0F4C81] text-white'
                : 'text-[#0F4C81] hover:bg-[#FFF7E6]'
            }`}
          >
            Manage {tab}
          </button>
        ))}
      </div>
      <div className="p-6">
        {activeTab === 'areas' && <AreasEditor areas={areas} updateData={(data) => updateData('areas', data)} />}
        {activeTab === 'hotels' && <HotelsEditor hotels={hotels} areas={areas} updateData={(data) => updateData('hotels', data)} />}
        {activeTab === 'tours' && <ToursEditor tours={tours} updateData={(data) => updateData('tours', data)} />}
      </div>
    </div>
  );
}

function AreasEditor({ areas, updateData }: { areas: any[], updateData: (data: any[]) => void }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = () => {
    if (isAdding) {
      const newId = Math.max(0, ...areas.map(a => a.id)) + 1;
      updateData([...areas, { ...editForm, id: newId }]);
      setIsAdding(false);
    } else {
      updateData(areas.map(a => a.id === editingId ? { ...a, ...editForm } : a));
      setEditingId(null);
    }
    setEditForm({});
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this area?')) {
      updateData(areas.filter(a => a.id !== id));
    }
  };

  const startEdit = (area: any) => {
    setEditingId(area.id);
    setEditForm(area);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setEditForm({ area_name: '', slug: '' });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-[#0F4C81]">Areas</h3>
        <button onClick={startAdd} className="flex items-center gap-2 bg-[#0F4C81] text-white px-4 py-2 rounded-lg text-sm hover:bg-opacity-90">
          <Plus size={16} /> Add Area
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FFF7E6] border-b border-[#0F4C81]/10">
              <th className="p-3 font-semibold text-[#0F4C81]">ID</th>
              <th className="p-3 font-semibold text-[#0F4C81]">Area Name</th>
              <th className="p-3 font-semibold text-[#0F4C81]">Slug</th>
              <th className="p-3 font-semibold text-[#0F4C81]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isAdding && (
              <tr className="border-b border-gray-100 bg-blue-50">
                <td className="p-3 text-gray-500">New</td>
                <td className="p-3"><input type="text" className="w-full p-1 border rounded" value={editForm.area_name || ''} onChange={e => setEditForm({...editForm, area_name: e.target.value})} placeholder="Area Name" /></td>
                <td className="p-3"><input type="text" className="w-full p-1 border rounded" value={editForm.slug || ''} onChange={e => setEditForm({...editForm, slug: e.target.value})} placeholder="Slug" /></td>
                <td className="p-3 flex gap-2">
                  <button onClick={handleSave} className="text-green-600 hover:text-green-800"><Save size={18} /></button>
                  <button onClick={() => setIsAdding(false)} className="text-red-600 hover:text-red-800"><X size={18} /></button>
                </td>
              </tr>
            )}
            {areas.map(area => (
              <tr key={area.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-3 text-gray-800">{area.id}</td>
                <td className="p-3">
                  {editingId === area.id ? (
                    <input type="text" className="w-full p-1 border rounded" value={editForm.area_name || ''} onChange={e => setEditForm({...editForm, area_name: e.target.value})} />
                  ) : area.area_name}
                </td>
                <td className="p-3">
                  {editingId === area.id ? (
                    <input type="text" className="w-full p-1 border rounded" value={editForm.slug || ''} onChange={e => setEditForm({...editForm, slug: e.target.value})} />
                  ) : area.slug}
                </td>
                <td className="p-3 flex gap-2">
                  {editingId === area.id ? (
                    <>
                      <button onClick={handleSave} className="text-green-600 hover:text-green-800"><Save size={18} /></button>
                      <button onClick={() => setEditingId(null)} className="text-red-600 hover:text-red-800"><X size={18} /></button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(area)} className="text-blue-600 hover:text-blue-800"><Edit2 size={18} /></button>
                      <button onClick={() => handleDelete(area.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HotelsEditor({ hotels, areas, updateData }: { hotels: any[], areas: any[], updateData: (data: any[]) => void }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = () => {
    if (isAdding) {
      const newId = Math.max(0, ...hotels.map(h => h.id)) + 1;
      updateData([...hotels, { ...editForm, id: newId, rooms: editForm.rooms || [] }]);
      setIsAdding(false);
    } else {
      updateData(hotels.map(h => h.id === editingId ? { ...h, ...editForm } : h));
      setEditingId(null);
    }
    setEditForm({});
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this hotel?')) {
      updateData(hotels.filter(h => h.id !== id));
    }
  };

  const startEdit = (hotel: any) => {
    setEditingId(hotel.id);
    setEditForm(hotel);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setEditForm({ hotel_name: '', area_id: areas[0]?.id || 1, star_rating: '3', description: '', rooms: [] });
  };

  const handleRoomChange = (index: number, field: string, value: string) => {
    const newRooms = [...(editForm.rooms || [])];
    newRooms[index] = { ...newRooms[index], [field]: value };
    setEditForm({ ...editForm, rooms: newRooms });
  };

  const addRoom = () => {
    const newRooms = [...(editForm.rooms || [])];
    const newRoomId = Math.max(0, ...hotels.flatMap(h => h.rooms?.map((r:any) => r.id) || []), ...newRooms.map(r => r.id || 0)) + 1;
    newRooms.push({ id: newRoomId, room_name: '', room_rate: '' });
    setEditForm({ ...editForm, rooms: newRooms });
  };

  const removeRoom = (index: number) => {
    const newRooms = [...(editForm.rooms || [])];
    newRooms.splice(index, 1);
    setEditForm({ ...editForm, rooms: newRooms });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-[#0F4C81]">Hotels</h3>
        <button onClick={startAdd} className="flex items-center gap-2 bg-[#0F4C81] text-white px-4 py-2 rounded-lg text-sm hover:bg-opacity-90">
          <Plus size={16} /> Add Hotel
        </button>
      </div>
      <div className="space-y-6">
        {isAdding && (
          <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg space-y-4">
            <h4 className="font-bold text-blue-800">New Hotel</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" className="p-2 border rounded" value={editForm.hotel_name || ''} onChange={e => setEditForm({...editForm, hotel_name: e.target.value})} placeholder="Hotel Name" />
              <select className="p-2 border rounded" value={editForm.area_id || ''} onChange={e => setEditForm({...editForm, area_id: parseInt(e.target.value)})}>
                {areas.map(a => <option key={a.id} value={a.id}>{a.area_name}</option>)}
              </select>
              <input type="text" className="p-2 border rounded" value={editForm.star_rating || ''} onChange={e => setEditForm({...editForm, star_rating: e.target.value})} placeholder="Star Rating (e.g., 4)" />
              <textarea className="p-2 border rounded" value={editForm.description || ''} onChange={e => setEditForm({...editForm, description: e.target.value})} placeholder="Description (HTML allowed)" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-sm">Rooms</span>
                <button onClick={addRoom} className="text-xs bg-blue-600 text-white px-2 py-1 rounded">Add Room</button>
              </div>
              {editForm.rooms?.map((room: any, idx: number) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input type="text" className="flex-1 p-1 border rounded text-sm" value={room.room_name} onChange={e => handleRoomChange(idx, 'room_name', e.target.value)} placeholder="Room Name" />
                  <input type="text" className="w-32 p-1 border rounded text-sm" value={room.room_rate} onChange={e => handleRoomChange(idx, 'room_rate', e.target.value)} placeholder="Rate (IDR)" />
                  <button onClick={() => removeRoom(idx)} className="text-red-600"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Save Hotel</button>
              <button onClick={() => setIsAdding(false)} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Cancel</button>
            </div>
          </div>
        )}

        {hotels.map(hotel => (
          <div key={hotel.id} className="p-4 border border-gray-200 rounded-lg hover:border-[#0F4C81]/30 transition-colors">
            {editingId === hotel.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" className="p-2 border rounded" value={editForm.hotel_name || ''} onChange={e => setEditForm({...editForm, hotel_name: e.target.value})} placeholder="Hotel Name" />
                  <select className="p-2 border rounded" value={editForm.area_id || ''} onChange={e => setEditForm({...editForm, area_id: parseInt(e.target.value)})}>
                    {areas.map(a => <option key={a.id} value={a.id}>{a.area_name}</option>)}
                  </select>
                  <input type="text" className="p-2 border rounded" value={editForm.star_rating || ''} onChange={e => setEditForm({...editForm, star_rating: e.target.value})} placeholder="Star Rating" />
                  <textarea className="p-2 border rounded" value={editForm.description || ''} onChange={e => setEditForm({...editForm, description: e.target.value})} placeholder="Description" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-sm">Rooms</span>
                    <button onClick={addRoom} className="text-xs bg-blue-600 text-white px-2 py-1 rounded">Add Room</button>
                  </div>
                  {editForm.rooms?.map((room: any, idx: number) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input type="text" className="flex-1 p-1 border rounded text-sm" value={room.room_name} onChange={e => handleRoomChange(idx, 'room_name', e.target.value)} placeholder="Room Name" />
                      <input type="text" className="w-32 p-1 border rounded text-sm" value={room.room_rate} onChange={e => handleRoomChange(idx, 'room_rate', e.target.value)} placeholder="Rate (IDR)" />
                      <button onClick={() => removeRoom(idx)} className="text-red-600"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Save</button>
                  <button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-[#1F1D1D]">{hotel.hotel_name}</h4>
                    <p className="text-sm text-gray-500">Area: {areas.find(a => a.id === hotel.area_id)?.area_name || 'Unknown'} | Stars: {hotel.star_rating}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(hotel)} className="text-blue-600 hover:text-blue-800"><Edit2 size={18} /></button>
                    <button onClick={() => handleDelete(hotel.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Rooms ({hotel.rooms?.length || 0})</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {hotel.rooms?.map((r: any) => (
                      <div key={r.id} className="text-sm bg-gray-50 p-2 rounded border border-gray-100 flex justify-between">
                        <span>{r.room_name}</span>
                        <span className="font-medium text-[#0F4C81]">IDR {Number(r.room_rate).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ToursEditor({ tours, updateData }: { tours: any[], updateData: (data: any[]) => void }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = () => {
    if (isAdding) {
      const newId = Math.max(0, ...tours.map(t => t.id)) + 1;
      updateData([...tours, { ...editForm, id: newId }]);
      setIsAdding(false);
    } else {
      updateData(tours.map(t => t.id === editingId ? { ...t, ...editForm } : t));
      setEditingId(null);
    }
    setEditForm({});
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this tour?')) {
      updateData(tours.filter(t => t.id !== id));
    }
  };

  const startEdit = (tour: any) => {
    setEditingId(tour.id);
    setEditForm(tour);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setEditForm({ title: '', description: '', tour_type: 'FD', comfortable_footwear: 0, heart_disease: 0, pregnant_women: 0 });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-[#0F4C81]">Tours & Activities</h3>
        <button onClick={startAdd} className="flex items-center gap-2 bg-[#0F4C81] text-white px-4 py-2 rounded-lg text-sm hover:bg-opacity-90">
          <Plus size={16} /> Add Tour
        </button>
      </div>
      <div className="space-y-4">
        {isAdding && (
          <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg space-y-4">
            <h4 className="font-bold text-blue-800">New Tour</h4>
            <div className="grid grid-cols-1 gap-4">
              <input type="text" className="p-2 border rounded" value={editForm.title || ''} onChange={e => setEditForm({...editForm, title: e.target.value})} placeholder="Tour Title" />
              <textarea className="p-2 border rounded h-24" value={editForm.description || ''} onChange={e => setEditForm({...editForm, description: e.target.value})} placeholder="Description (HTML allowed)" />
              <div className="flex gap-4 items-center">
                <select className="p-2 border rounded" value={editForm.tour_type || ''} onChange={e => setEditForm({...editForm, tour_type: e.target.value})}>
                  <option value="FD">Full Day (FD)</option>
                  <option value="HD">Half Day (HD)</option>
                  <option value="TRANSFERS">Transfers</option>
                  <option value="Day Free">Day Free</option>
                </select>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editForm.comfortable_footwear === 1} onChange={e => setEditForm({...editForm, comfortable_footwear: e.target.checked ? 1 : 0})} /> Comfortable Footwear</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editForm.pregnant_women === 1} onChange={e => setEditForm({...editForm, pregnant_women: e.target.checked ? 1 : 0})} /> Pregnant Women Allowed</label>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Save Tour</button>
              <button onClick={() => setIsAdding(false)} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Cancel</button>
            </div>
          </div>
        )}

        {tours.map(tour => (
          <div key={tour.id} className="p-4 border border-gray-200 rounded-lg hover:border-[#0F4C81]/30 transition-colors">
            {editingId === tour.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <input type="text" className="p-2 border rounded" value={editForm.title || ''} onChange={e => setEditForm({...editForm, title: e.target.value})} placeholder="Tour Title" />
                  <textarea className="p-2 border rounded h-24" value={editForm.description || ''} onChange={e => setEditForm({...editForm, description: e.target.value})} placeholder="Description (HTML allowed)" />
                  <div className="flex gap-4 items-center flex-wrap">
                    <select className="p-2 border rounded" value={editForm.tour_type || ''} onChange={e => setEditForm({...editForm, tour_type: e.target.value})}>
                      <option value="FD">Full Day (FD)</option>
                      <option value="HD">Half Day (HD)</option>
                      <option value="TRANSFERS">Transfers</option>
                      <option value="Day Free">Day Free</option>
                    </select>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editForm.comfortable_footwear === 1} onChange={e => setEditForm({...editForm, comfortable_footwear: e.target.checked ? 1 : 0})} /> Comfortable Footwear</label>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editForm.pregnant_women === 1} onChange={e => setEditForm({...editForm, pregnant_women: e.target.checked ? 1 : 0})} /> Pregnant Women Allowed</label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Save</button>
                  <button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 pr-4">
                    <h4 className="font-bold text-[#1F1D1D]">{tour.title}</h4>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs font-medium bg-gray-100 px-2 py-0.5 rounded text-gray-600">{tour.tour_type}</span>
                      {tour.comfortable_footwear === 1 && <span className="text-xs font-medium bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-200">Footwear Req.</span>}
                      {tour.pregnant_women === 0 && <span className="text-xs font-medium bg-red-50 text-red-700 px-2 py-0.5 rounded border border-red-200">No Pregnant Women</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => startEdit(tour)} className="text-blue-600 hover:text-blue-800"><Edit2 size={18} /></button>
                    <button onClick={() => handleDelete(tour.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
