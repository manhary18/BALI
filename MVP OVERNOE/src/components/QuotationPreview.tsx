import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useItinerary } from '../context/ItineraryContext';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Save, Info } from 'lucide-react';

export default function QuotationPreview() {
  const { state, dispatch } = useItinerary();
  const { hotels: hotelsData, tours: toursData } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { generalInfo, hotels, activities } = state;
  const pdfRef = useRef<HTMLDivElement>(null);

  const convertToINR = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return 0;
    // Assume USD if less than 10000, else IDR
    if (num < 10000) {
      return num * 93;
    }
    return num / 186;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount);
  };

  const calculateTotalCost = () => {
    let total = 0;
    
    // Calculate hotel costs
    hotels.forEach(h => {
      if (h.hotelId && h.roomId) {
        const hotel = hotelsData.find(ht => ht.id === h.hotelId);
        const room = hotel?.rooms?.find((r: any) => r.id === h.roomId);
        if (room && h.checkIn && h.checkOut) {
          const start = new Date(h.checkIn);
          const end = new Date(h.checkOut);
          const nights = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
          total += convertToINR(room.room_rate) * nights;
        }
      }
    });

    // Calculate tour costs (mock cost of $50 per tour for demo, converted to INR)
    activities.forEach(a => {
      if (a.tourId) total += 50 * 93;
      if (a.lunch) total += 15 * 93;
      if (a.dinner) total += 25 * 93;
    });

    return Math.round(total);
  };

  const baseTotalCost = calculateTotalCost();
  const costPerAdult = baseTotalCost / (generalInfo.adults || 1);
  // Apply 23% markup and add 807 INR per person
  const finalTariffPerAdult = (costPerAdult * 1.23) + 807;

  const [isGenerating, setIsGenerating] = React.useState(false);

  const handleDownloadPDF = async () => {
    if (!pdfRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const padding = 10;
      const imgWidth = pdfWidth - 2 * padding;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = padding;

      pdf.addImage(imgData, 'PNG', padding, position, imgWidth, imgHeight);
      heightLeft -= (pdfHeight - 2 * padding);

      while (heightLeft > 0) {
        position -= (pdfHeight - 2 * padding);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', padding, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 2 * padding);
      }
      
      pdf.save(`Overnoe_Quotation_${generalInfo.travellerName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const quotationId = useRef(`OVN-${Date.now().toString().slice(-6)}`);

  const handleSaveItinerary = async () => {
    const newItinerary = {
      id: quotationId.current,
      userId: generalInfo.mobileNumber,
      name: `${generalInfo.travellerName}'s Bali Trip`,
      createdAt: new Date().toISOString(),
      data: state
    };

    try {
      const response = await fetch('/api/itineraries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: newItinerary.id,
          userEmail: newItinerary.userId,
          ...newItinerary
        }),
      });

      if (response.ok) {
        alert(`Itinerary saved successfully! Your Quotation ID is ${quotationId.current}`);
      } else {
        alert('Failed to save itinerary.');
      }
    } catch (error) {
      console.error('Error saving itinerary:', error);
      alert('An error occurred while saving.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div ref={pdfRef} className="bg-[#FFFFFF] p-10 rounded-xl border border-[#0F4C811A] print:border-none">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-[#0F4C81] pb-6 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-[#0F4C81] font-heading tracking-tight">OVERNOE</h1>
            <p className="text-[#A7D5F2] font-medium mt-1">DIY Bali Itinerary Builder</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-[#6B7280]">Quotation Ref: {quotationId.current}</p>
            <p className="text-sm text-[#6B7280]">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Summary Table */}
        <div className="bg-[#FFF7E680] rounded-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-[#0F4C81] mb-4 font-heading">Trip Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div>
              <p className="text-sm text-[#6B7280] mb-1">Traveller Name</p>
              <p className="font-semibold text-[#1F1D1D]">{generalInfo.travellerName}</p>
            </div>
            <div>
              <p className="text-sm text-[#6B7280] mb-1">Mobile Number</p>
              <p className="font-semibold text-[#1F1D1D]">{generalInfo.mobileNumber}</p>
            </div>
            <div>
              <p className="text-sm text-[#6B7280] mb-1">Travel Dates</p>
              <p className="font-semibold text-[#1F1D1D]">
                {new Date(generalInfo.startDate).toLocaleDateString()} ({generalInfo.nights} Nights)
              </p>
            </div>
            <div>
              <p className="text-sm text-[#6B7280] mb-1">Passengers</p>
              <p className="font-semibold text-[#1F1D1D]">
                {generalInfo.adults} Adults, {generalInfo.children} Children
              </p>
            </div>
            <div>
              <p className="text-sm text-[#6B7280] mb-1">Final Tariff (Per Adult)</p>
              <p className="font-bold text-2xl text-[#0F4C81]">{formatCurrency(finalTariffPerAdult)}</p>
            </div>
          </div>
        </div>

        {/* Accommodation */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-[#0F4C81] mb-4 font-heading border-b border-[#E5E7EB] pb-2">Accommodation</h3>
          <div className="space-y-4">
            {hotels.map((h, i) => {
              const hotel = hotelsData.find(ht => ht.id === h.hotelId);
              const room = hotel?.rooms?.find((r: any) => r.id === h.roomId);
              if (!hotel) return null;

              return (
                <div key={i} className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-[#1F1D1D]">{hotel.hotel_name}</p>
                    <p className="text-sm text-[#4B5563]">{room?.room_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-[#0F4C81]">
                      {new Date(h.checkIn).toLocaleDateString()} - {new Date(h.checkOut).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Itinerary */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-[#0F4C81] mb-4 font-heading border-b border-[#E5E7EB] pb-2">Daily Itinerary</h3>
          <div className="space-y-6">
            {activities.map((activity, i) => {
              const tour = toursData.find(t => t.id === activity.tourId);
              
              return (
                <div key={i} className="flex gap-4">
                  <div className="w-16 shrink-0 pt-1">
                    <div className="bg-[#0F4C81] text-[#FFFFFF] text-center py-1 rounded font-bold text-sm">
                      Day {i + 1}
                    </div>
                  </div>
                  <div className="flex-1 pb-6 border-b border-[#F3F4F6] last:border-0">
                    <h4 className="font-bold text-[#1F1D1D] text-lg mb-2">
                      {tour ? tour.title : 'Free Day at Leisure'}
                    </h4>
                    
                    {tour && (
                      <div 
                        className="text-sm text-[#4B5563] mb-3"
                        dangerouslySetInnerHTML={{ __html: tour.description }}
                      />
                    )}

                    <div className="flex flex-wrap gap-2 mt-2">
                      {activity.lunch && (
                        <span className="px-2 py-1 bg-[#FFF7E6] text-[#0F4C81] text-xs font-medium rounded border border-[#0F4C8133]">
                          Lunch Included
                        </span>
                      )}
                      {activity.dinner && (
                        <span className="px-2 py-1 bg-[#FFF7E6] text-[#0F4C81] text-xs font-medium rounded border border-[#0F4C8133]">
                          Dinner Included
                        </span>
                      )}
                      {tour?.comfortable_footwear === 1 && (
                        <span className="px-2 py-1 bg-[#F0FDF4] text-[#15803D] text-xs font-medium rounded border border-[#BBF7D0]">
                          Comfortable Footwear Recommended
                        </span>
                      )}
                      {tour?.pregnant_women === 0 && (
                        <span className="px-2 py-1 bg-[#FEF2F2] text-[#B91C1C] text-xs font-medium rounded border border-[#FECACA]">
                          Not suitable for pregnant women
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inclusions & Exclusions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-[#F0FDF4] p-6 rounded-lg border border-[#BBF7D0]">
            <h3 className="text-lg font-bold text-[#15803D] mb-4 font-heading">Inclusions</h3>
            <ul className="space-y-2 text-sm text-[#1F1D1D]">
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> Accommodation as selected</li>
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> Daily breakfast at the hotel</li>
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> Tours and activities as per itinerary</li>
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> Airport transfers (Private)</li>
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> English speaking guide during tours</li>
              <li className="flex gap-2"><span className="text-[#15803D]">✓</span> All applicable taxes</li>
            </ul>
          </div>
          <div className="bg-[#FEF2F2] p-6 rounded-lg border border-[#FECACA]">
            <h3 className="text-lg font-bold text-[#B91C1C] mb-4 font-heading">Exclusions</h3>
            <ul className="space-y-2 text-sm text-[#1F1D1D]">
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> International/Domestic flights</li>
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> Visa fees and travel insurance</li>
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> Meals not mentioned in itinerary</li>
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> Personal expenses (laundry, phone calls)</li>
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> Tipping for guide and driver</li>
              <li className="flex gap-2"><span className="text-[#B91C1C]">✗</span> Early check-in / Late check-out</li>
            </ul>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-[#0F4C81] mb-4 font-heading border-b border-[#E5E7EB] pb-2">Terms & Conditions</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#4B5563]">
            <li>The above quotation is valid for 7 days from the date of issue.</li>
            <li>Rooms and rates are subject to availability at the time of confirmation.</li>
            <li>Standard hotel check-in time is 14:00 hrs and check-out time is 12:00 hrs.</li>
            <li>A non-refundable deposit of 25% is required to secure the booking.</li>
            <li>Full payment must be made at least 30 days prior to arrival.</li>
            <li>Cancellation policies apply as per the respective hotels and service providers.</li>
          </ul>
        </div>

      </div>

      <div className="bg-[#E0F2FE] border border-[#BAE6FD] rounded-lg p-4 mb-6 print:hidden">
        <h4 className="text-[#0369A1] font-semibold mb-2 flex items-center gap-2">
          <Info size={20} /> How to confirm your booking
        </h4>
        <p className="text-[#0284C7] text-sm">
          Once you have generated your quotation, you can share the downloaded PDF via WhatsApp or Email with our team to confirm your booking and proceed with payment.
        </p>
      </div>

      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={() => dispatch({ type: 'SET_STEP', payload: 3 })}
          className="px-8 py-3 rounded-lg font-medium border border-[#0F4C81] text-[#0F4C81] hover:bg-[#0F4C81]/5 transition-colors"
        >
          Back to Builder
        </button>
        <div className="flex gap-4">
          <button
            onClick={handleSaveItinerary}
            className="flex items-center gap-2 bg-white text-[#0F4C81] border border-[#0F4C81] px-6 py-3 rounded-lg font-medium hover:bg-[#0F4C81]/5 transition-colors"
          >
            <Save size={20} /> Save Itinerary
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 bg-[#0F4C81] text-white px-6 py-3 rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <Download size={20} /> {isGenerating ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
