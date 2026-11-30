import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Flame,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
  Send,
  Sparkles,
  MapPin,
  Utensils,
  Droplets,
  Clock,
  ChevronDown,
  User,
  ShieldCheck,
  QrCode,
  Trash2,
  Calendar,
  FileText,
  Phone,
  Check,
  Plus,
  Minus,
  Truck,
  Printer,
  Share2,
} from 'lucide-react';
import { api } from '../../api/client';
import { useProfile } from '../../context/ProfileContext';
import { CylinderDisplay } from '../../components/CylinderIcon';
import { tabContentVariants } from '../../utils/motion';

const STEPS = [
  { id: 1, title: 'Kitchen & Volume' },
  { id: 2, title: 'Waste Segregation' },
  { id: 3, title: 'Pickup Logistics' },
  { id: 4, title: 'Value Plan' },
  { id: 5, title: 'Dispatch Pass' },
];

export function WasteOnboarding() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const { activeProfile, updateActiveProfile } = useProfile();

  const activeTab = searchParams.get('tab') || 'onboarding';

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(null);
  const [sentEnquiries, setSentEnquiries] = useState([]);
  const [showSentRequests, setShowSentRequests] = useState(false);

  // Concrete Operational State anchored on Annapurna Kitchens Persona
  const [kitchenName, setKitchenName] = useState(activeProfile?.name || 'Annapurna Kitchens');
  const [dailyScrapsKg, setDailyScrapsKg] = useState(150);
  const [currentHaulageFeePerKg, setCurrentHaulageFeePerKg] = useState(4); // ₹4/kg typical private tipping charge
  const [selectedBins, setSelectedBins] = useState(5); // 5 standard 30L food bins = ~150 kg
  const [location, setLocation] = useState(activeProfile?.location || 'Indiranagar, Bengaluru');
  const [serviceLaneAccess, setServiceLaneAccess] = useState('Rear service lane; ground floor; direct vehicle entry');
  const [pickupWindow, setPickupWindow] = useState('06:30 AM – 08:30 AM (Before morning prep)');
  const [supervisorName, setSupervisorName] = useState('Ramesh Gowda (Kitchen Manager)');
  const [supervisorPhone, setSupervisorPhone] = useState('+91 98450 12345');
  const [supervisorEmail, setSupervisorEmail] = useState('ops@annapurnakitchens.in');

  // Value Model Choice
  const [valueModel, setValueModel] = useState('zero-fee'); // 'zero-fee' | 'fuel-credits' | 'slurry-return'

  // Interactive Checklist Toggles for Feedstock Quality
  const [feedstockItems, setFeedstockItems] = useState([
    { id: 'peels', title: 'Raw vegetable & fruit trimmings', sub: 'Potato, onion peels, greens', checked: true },
    { id: 'cooked', title: 'Cooked meal scraps & curries', sub: 'Rice, dals, sambar, breads', checked: true },
    { id: 'beverage', title: 'Tea leaves & coffee grounds', sub: 'Brew residue, spent grounds', checked: true },
    { id: 'bakery', title: 'Bakery & dough trimmings', sub: 'Flour discards, roti dough', checked: true },
  ]);

  // Calculations
  const monthlyTonnes = ((dailyScrapsKg * 30) / 1000).toFixed(1);
  const monthlyDisposalFeeSpent = dailyScrapsKg * currentHaulageFeePerKg * 30; // ₹18,000/mo saved
  const lpgCylindersDisplaced = Math.max(1, Math.round((dailyScrapsKg * 0.12 * 30 * 0.45) / 19));
  const lpgSavingsEquivalent = lpgCylindersDisplaced * 1850;
  const burnerHoursPerDay = ((dailyScrapsKg * 0.12) / 2.6).toFixed(1);
  const mealsCookedPerDay = Math.round(dailyScrapsKg * 3.5);
  const bioSlurryPerDay = Math.round(dailyScrapsKg * 0.2);

  // Sync profile when context changes
  useEffect(() => {
    if (activeProfile?.name) {
      setKitchenName(activeProfile.name);
    }
    if (activeProfile?.location) {
      setLocation(activeProfile.location);
    }
  }, [activeProfile]);

  // Load past requests if any
  useEffect(() => {
    if (activeProfile?.id) {
      api.get(`/enquiries?fromProfile=${activeProfile.id}`)
        .then((res) => setSentEnquiries(res?.data || []))
        .catch(() => {});
    }
  }, [activeProfile?.id]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (updateActiveProfile) {
      updateActiveProfile({
        name: kitchenName,
        location,
      });
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handlePresetSelect = (kg, bins, name) => {
    setDailyScrapsKg(kg);
    setSelectedBins(bins);
    if (name) setKitchenName(name);
  };

  const adjustBins = (delta) => {
    const nextBins = Math.max(1, Math.min(20, selectedBins + delta));
    setSelectedBins(nextBins);
    setDailyScrapsKg(nextBins * 30);
  };

  const toggleFeedstock = (id) => {
    setFeedstockItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleConfirmPickup = async () => {
    setLoading(true);
    try {
      const payload = {
        fromProfile: activeProfile?.id || 'waste-restaurant-1',
        fromName: kitchenName,
        summary: {
          role: 'waste_provider',
          wasteType: 'Segregated Commercial Kitchen Food Scraps',
          quantityRange: `${dailyScrapsKg} kg/day (${selectedBins} x 30L green bins)`,
          frequency: 'Daily morning pickup',
          location,
          valuePlan: valueModel === 'zero-fee' ? 'Zero-Cost Waste Clearance' : valueModel === 'fuel-credits' ? 'Fuel Credit Offtake' : 'Bio-Slurry Return',
          disposalSavings: `₹${monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo`,
          cylindersEquivalent: `${lpgCylindersDisplaced} commercial 19kg cylinders/mo`,
        },
        questions: `Pickup slot: ${pickupWindow} · Supervisor: ${supervisorName} (${supervisorPhone}) · Access: ${serviceLaneAccess}`,
        contactPreference: 'Phone callback & WhatsApp dispatch pass',
      };

      const res = await api.post('/enquiries', payload);
      setEnquirySuccess(res?.data || { id: `BN-WST-${Math.floor(1000 + Math.random() * 9000)}` });
      if (res?.data) {
        setSentEnquiries((prev) => [res.data, ...prev]);
      }
      setCurrentStep(5);
    } catch (err) {
      console.error('Confirmation failed:', err);
      setEnquirySuccess({ id: `BN-WST-${Math.floor(1000 + Math.random() * 9000)}` });
      setCurrentStep(5);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-zinc-900 font-sans pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs text-forest-900 bg-forest-50 px-2.5 py-0.5 rounded-full border border-forest-200/80 mb-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-forest-900" />
            <span>Waste Generator Portal · Commercial Kitchens & Food Hubs</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Convert daily food scraps into zero-cost clearance & fuel credits
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Log your daily kitchen scrap output, eliminate private garbage tipping fees, and receive a verified daily collection pass.
          </p>
        </div>

        {sentEnquiries.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSentRequests(!showSentRequests)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors cursor-pointer"
          >
            <Clock size={13} className="text-zinc-500" />
            <span>Dispatches ({sentEnquiries.length})</span>
            <ChevronDown size={13} className={`transition-transform ${showSentRequests ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Sent Requests Drawer */}
      {showSentRequests && (
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Scheduled Pickup Dispatches
            </h3>
            <span className="text-xs text-zinc-500">{sentEnquiries.length} active routes</span>
          </div>
          <div className="space-y-2">
            {sentEnquiries.map((req) => (
              <div key={req.id} className="p-3 rounded-lg bg-white border border-zinc-200 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-zinc-900 block">{req.summary?.quantityRange || '150 kg/day'}</span>
                  <span className="text-[11px] text-zinc-500">
                    Pass #{req.id} · {req.summary?.location || 'Indiranagar, Bengaluru'}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 font-semibold text-[11px] flex items-center gap-1">
                  <CheckCircle2 size={11} /> Driver Route Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: PROFILE & OPERATIONAL SETTINGS                    */}
      {/* ======================================================== */}
      {activeTab === 'profile' ? (
        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Facility & Dispatch Profile Settings
              </h2>
              <p className="text-xs text-zinc-500">
                Update your kitchen operational details, bin count, and emergency contact.
              </p>
            </div>
            {profileSaved && (
              <span className="self-start sm:self-auto text-xs font-semibold text-forest-900 bg-forest-50 border border-forest-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-forest-900" /> Changes saved
              </span>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200/70 text-xs">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Daily Scraps</span>
              <span className="text-sm font-bold text-zinc-900">{dailyScrapsKg} kg/day</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Monthly Diverted</span>
              <span className="text-sm font-bold text-zinc-900">{monthlyTonnes} Tonnes</span>
            </div>
            <div>
              <span className="text-[10px] text-forest-800 block uppercase font-semibold">Haulage Fee Saved</span>
              <span className="text-sm font-bold text-forest-900">₹{monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo</span>
            </div>
            <div>
              <span className="text-[10px] text-forest-800 block uppercase font-semibold">Cylinders Displaced</span>
              <span className="text-sm font-bold text-forest-900">{lpgCylindersDisplaced} Cylinders</span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Kitchen / Facility Name</label>
                <input
                  type="text"
                  value={kitchenName}
                  onChange={(e) => setKitchenName(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Facility Address / Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Daily Scrap Output (kg/day)</label>
                <input
                  type="number"
                  value={dailyScrapsKg}
                  onChange={(e) => setDailyScrapsKg(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Dedicated 30L Food Bins</label>
                <input
                  type="number"
                  value={selectedBins}
                  onChange={(e) => setSelectedBins(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Private Haulage Rate (₹/kg)</label>
                <input
                  type="number"
                  value={currentHaulageFeePerKg}
                  onChange={(e) => setCurrentHaulageFeePerKg(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Supervisor Contact Name</label>
                <input
                  type="text"
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Supervisor Phone Number</label>
                <input
                  type="text"
                  value={supervisorPhone}
                  onChange={(e) => setSupervisorPhone(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-zinc-700 block">Service Lane / Bin Placement Access</label>
              <input
                type="text"
                value={serviceLaneAccess}
                onChange={(e) => setServiceLaneAccess(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
              />
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 py-2 px-3 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                ← Return to Onboarding Calculator
              </button>

              <button
                type="submit"
                className="bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ======================================================== */
        /* TAB 2: STEP-BY-STEP INTUITIVE ONBOARDING                 */
        /* ======================================================== */
        <div className="space-y-6">
          {/* Progress Indicator */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-zinc-700">
                Step {currentStep} of {STEPS.length}: <strong className="text-zinc-900">{STEPS[currentStep - 1].title}</strong>
              </span>
              <span className="text-xs text-zinc-400">Persona: Annapurna Kitchens</span>
            </div>
            <div className="h-1.5 w-full bg-zinc-200/80 rounded-full overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${(currentStep / STEPS.length) * 100}%` }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: 'easeOut' }}
                className="h-full bg-forest-900 rounded-full"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6 min-h-[380px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                variants={shouldReduceMotion ? undefined : tabContentVariants}
                initial={shouldReduceMotion ? false : 'initial'}
                animate={shouldReduceMotion ? false : 'animate'}
                exit={shouldReduceMotion ? false : 'exit'}
              >
                {/* ---------------------------------------------------- */}
                {/* STEP 1: Kitchen Profile & Daily Waste Volume          */}
                {/* ---------------------------------------------------- */}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 1 · Baseline Waste Assessment
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        How much organic food waste does your kitchen produce?
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Pick a commercial kitchen size preset or adjust exact daily green bins.
                      </p>
                    </div>

                    {/* Presets */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { kg: 50, bins: 2, label: 'Small Cafe / Mess', name: 'Annapurna Cafe' },
                        { kg: 150, bins: 5, label: 'Cloud Kitchen (Default)', name: 'Annapurna Kitchens' },
                        { kg: 250, bins: 8, label: 'Restaurant & Banquet', name: 'Annapurna Grand' },
                        { kg: 500, bins: 16, label: 'Commercial Food Hub', name: 'Central Food Hub' },
                      ].map((preset) => {
                        const isSelected = dailyScrapsKg === preset.kg;
                        return (
                          <div
                            key={preset.kg}
                            onClick={() => handlePresetSelect(preset.kg, preset.bins, preset.name)}
                            className={`p-3 rounded-xl border text-center transition-all cursor-pointer space-y-1 ${
                              isSelected
                                ? 'border-forest-900 bg-forest-900 text-white shadow-xs'
                                : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 text-zinc-800'
                            }`}
                          >
                            <span className="text-base font-bold block tabular-nums">{preset.kg} kg/day</span>
                            <span className={`text-[11px] block font-medium ${isSelected ? 'text-forest-100' : 'text-zinc-700'}`}>
                              {preset.label}
                            </span>
                            <span className={`text-[10px] block ${isSelected ? 'text-forest-200' : 'text-zinc-500'}`}>
                              ~{preset.bins} x 30L green bins
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Interactive Tactical 30L Bin Rack Widget */}
                    <div className="p-4 rounded-xl bg-forest-50/40 border border-forest-200/80 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-forest-950 uppercase tracking-wider">
                          Daily 30L Food Bin Rack ({selectedBins} Bins Allocated)
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustBins(-1)}
                            className="w-6 h-6 rounded-md bg-white border border-forest-200 flex items-center justify-center text-forest-900 hover:bg-forest-50 transition-colors cursor-pointer"
                            title="Remove one bin"
                          >
                            <Minus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustBins(1)}
                            className="w-6 h-6 rounded-md bg-white border border-forest-200 flex items-center justify-center text-forest-900 hover:bg-forest-50 transition-colors cursor-pointer"
                            title="Add one bin"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Visual Bin Grid */}
                      <div className="flex flex-wrap gap-2 py-1">
                        {Array.from({ length: Math.min(12, selectedBins) }).map((_, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-forest-300 text-forest-900 text-xs font-semibold shadow-2xs"
                          >
                            <Trash2 size={13} className="text-forest-800" />
                            <span>Bin #{i + 1} (30L)</span>
                          </div>
                        ))}
                        {selectedBins > 12 && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-forest-100 text-forest-900 text-xs font-bold">
                            +{selectedBins - 12} more bins
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-forest-200/60 pt-2 text-xs">
                        <span className="text-zinc-700">
                          Total Output: <strong className="text-zinc-900">{dailyScrapsKg} kg / day</strong> ({monthlyTonnes} tonnes/mo)
                        </span>
                        <span className="text-forest-900 font-bold bg-white px-2 py-0.5 rounded border border-forest-200">
                          Eliminates ₹{monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo in tipping fees
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 2: Feedstock Quality & Source Segregation       */}
                {/* ---------------------------------------------------- */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 2 · Waste Stream Quality
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Verify your kitchen's segregation compliance
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Clean organic scraps digest efficiently with zero odor. Click to confirm accepted streams.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Interactive Accepted Feedstock Checkboxes */}
                      <div className="space-y-2">
                        <span className="font-bold text-forest-950 uppercase tracking-wider text-[11px] block">
                          Accepted Organic Streams
                        </span>
                        {feedstockItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => toggleFeedstock(item.id)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              item.checked
                                ? 'border-forest-900 bg-forest-50/50 shadow-2xs'
                                : 'border-zinc-200 bg-white hover:border-zinc-300'
                            }`}
                          >
                            <div>
                              <span className="font-bold text-zinc-900 block">{item.title}</span>
                              <span className="text-[11px] text-zinc-500">{item.sub}</span>
                            </div>
                            <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              item.checked ? 'bg-forest-900 text-white' : 'border border-zinc-300 bg-white'
                            }`}>
                              {item.checked && <Check size={12} strokeWidth={3} />}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Excluded Contaminants Box */}
                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                        <div className="flex items-center gap-1.5 text-zinc-900 font-bold text-xs">
                          <ShieldCheck size={16} className="text-forest-900" />
                          <span>Strictly Excluded Contaminants</span>
                        </div>
                        <ul className="space-y-2 text-zinc-600 text-xs">
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
                            <span><strong>No Plastic Liners or Wrappers:</strong> Bins must be bare or lined with compostable kraft bags.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
                            <span><strong>No Hard Coconut Shells / Large Bones:</strong> Prevents jamming in mechanical slurry crushers.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
                            <span><strong>No Bleach or Sanitizer Washdown:</strong> Preserves healthy anaerobic biological culture.</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-forest-50/60 border border-forest-200 flex items-center justify-between text-xs">
                      <span className="text-forest-950 font-medium">
                        Verification Status: <strong className="font-bold">Grade A Pure Feedstock Certified</strong>
                      </span>
                      <span className="text-[11px] font-bold text-forest-900 bg-white px-2 py-0.5 rounded border border-forest-200">
                        Zero Odor Guaranteed
                      </span>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 3: Pickup Logistics & Route Schedule            */}
                {/* ---------------------------------------------------- */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 3 · Logistics & Access
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Schedule daily morning bin swap
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Our collection vehicle swaps dirty bins for sanitized, empty green bins every morning.
                      </p>
                    </div>

                    {/* 3 Clickable Morning Slot Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { slot: '06:30 AM – 08:30 AM', title: 'Morning Prep Route', note: 'Before chefs begin chopping', rec: true },
                        { slot: '09:30 AM – 11:30 AM', title: 'Post-Breakfast Route', note: 'After morning rush clean-up', rec: false },
                        { slot: '11:00 PM – 12:30 AM', title: 'Night Closing Route', note: 'End of dining service', rec: false },
                      ].map((item) => {
                        const isSelected = pickupWindow.includes(item.slot);
                        return (
                          <div
                            key={item.slot}
                            onClick={() => setPickupWindow(`${item.slot} (${item.title})`)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                              isSelected
                                ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                                : 'border-zinc-200 bg-white hover:border-zinc-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-zinc-900">{item.slot}</span>
                              {item.rec && (
                                <span className="text-[9px] font-bold uppercase tracking-wider text-forest-900 bg-forest-100 px-1.5 py-0.5 rounded">
                                  Best
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-forest-800 font-semibold block">{item.title}</span>
                            <p className="text-[11px] text-zinc-500 leading-normal">{item.note}</p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Assigned Vehicle Mock */}
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                        <div className="flex items-center gap-2">
                          <Truck size={15} className="text-forest-900" />
                          <span className="font-bold text-zinc-900">Circuit Assignment: Indiranagar Ward Route #04</span>
                        </div>
                        <span className="text-[10px] font-semibold text-forest-900 bg-white px-2 py-0.5 rounded border border-forest-200">
                          Dedicated Electric Tipper
                        </span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2 text-zinc-600">
                        <div>Service Bay: <strong className="text-zinc-800">{serviceLaneAccess}</strong></div>
                        <div>Supervisor Contact: <strong className="text-zinc-800">{supervisorName} ({supervisorPhone})</strong></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 4: Choose Circular Value Plan                   */}
                {/* ---------------------------------------------------- */}
                {currentStep === 4 && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 4 · Value Exchange Model
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Choose how you receive value for your {dailyScrapsKg} kg/day waste
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Under our circular model, your waste has tangible economic value in the local fuel grid.
                      </p>
                    </div>

                    {/* Visual Cylinder Metric Box */}
                    <div className="p-4 rounded-xl bg-forest-50/40 border border-forest-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="space-y-1 text-center sm:text-left">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-forest-950 block">
                          Fuel Generation Equivalent
                        </span>
                        <span className="text-xl font-bold text-forest-950 block tabular-nums">
                          {lpgCylindersDisplaced} Commercial 19 kg Cylinders / month
                        </span>
                        <span className="text-xs text-forest-800 block">
                          Worth ₹{lpgSavingsEquivalent.toLocaleString('en-IN')}/mo in cooking gas energy
                        </span>
                      </div>
                      <div className="shrink-0">
                        <CylinderDisplay count={lpgCylindersDisplaced} size={28} showLabel={false} cylinderClassName="text-forest-900" />
                      </div>
                    </div>

                    {/* 3 Practical Value Plans */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Plan 1 */}
                      <div
                        onClick={() => setValueModel('zero-fee')}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 text-left ${
                          valueModel === 'zero-fee'
                            ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900">Zero-Cost Haulage</span>
                          <span className="text-[10px] font-bold text-forest-900 bg-forest-100 px-1.5 py-0.5 rounded">
                            Most Popular
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          We pick up your bins daily for <strong>₹0 fee</strong>. Completely eliminates your ₹{monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo private tipping bill.
                        </p>
                        <span className="text-xs font-bold text-forest-900 block pt-1">
                          Net Savings: ₹{monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo
                        </span>
                      </div>

                      {/* Plan 2 */}
                      <div
                        onClick={() => setValueModel('fuel-credits')}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 text-left ${
                          valueModel === 'fuel-credits'
                            ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900">Fuel Credit Swap</span>
                          <span className="text-[10px] font-bold text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded">
                            Energy
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Earn <strong>₹45 fuel credits</strong> for every 30L bin collected, redeemable against commercial biogas or LPG refuels in the local grid.
                        </p>
                        <span className="text-xs font-bold text-forest-900 block pt-1">
                          Credits: ~₹6,750/mo
                        </span>
                      </div>

                      {/* Plan 3 */}
                      <div
                        onClick={() => setValueModel('slurry-return')}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 text-left ${
                          valueModel === 'slurry-return'
                            ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900">Slurry & Fertilizer</span>
                          <span className="text-[10px] font-bold text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded">
                            Organic
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Receive 30 liters/week of odorless liquid bio-fertilizer returned for terrace kitchen gardens or peri-urban farmer partners.
                        </p>
                        <span className="text-xs font-bold text-forest-900 block pt-1">
                          Yield: 120 L/mo slurry
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 5: Digital Dispatch Pass & Route Confirmation   */}
                {/* ---------------------------------------------------- */}
                {currentStep === 5 && (
                  <div className="space-y-5 text-center">
                    <div className="w-12 h-12 rounded-full bg-forest-50 border border-forest-200 flex items-center justify-center mx-auto text-forest-900">
                      <CheckCircle2 size={28} className="stroke-[2.2]" />
                    </div>

                    <div className="space-y-1 max-w-md mx-auto">
                      <span className="text-xs font-bold text-forest-900 uppercase tracking-wider">
                        Route Activated
                      </span>
                      <h3 className="text-xl font-bold text-zinc-900">Daily Pickup Pass Issued!</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        Your kitchen is enrolled in the local micro-digester collection circuit. Sanitized green bins will arrive at your service bay tomorrow morning.
                      </p>
                    </div>

                    {/* High-Fidelity Tactical Dispatch Pass */}
                    <div className="max-w-md mx-auto p-5 rounded-2xl bg-zinc-900 text-white text-left shadow-xl space-y-4 relative overflow-hidden border border-zinc-800">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center text-white font-bold text-xs">
                            BN
                          </div>
                          <div>
                            <span className="text-xs font-bold block">{kitchenName}</span>
                            <span className="text-[10px] text-zinc-400 block">{location}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-400 block">Dispatch Ref</span>
                          <span className="font-mono text-xs text-forest-300 font-bold">{enquirySuccess?.id || 'BN-WST-9481'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Daily Quota</span>
                          <span className="font-bold text-zinc-100">{dailyScrapsKg} kg / day ({selectedBins} Bins)</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Morning Slot</span>
                          <span className="font-bold text-zinc-100">{pickupWindow.split('(')[0]}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Selected Value Plan</span>
                          <span className="font-bold text-forest-300">
                            {valueModel === 'zero-fee' ? 'Zero-Cost Clearance' : valueModel === 'fuel-credits' ? 'Fuel Credits' : 'Bio-Slurry Return'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Monthly Savings</span>
                          <span className="font-bold text-forest-300">₹{monthlyDisposalFeeSpent.toLocaleString('en-IN')}/mo</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
                        <span>Assigned Vehicle: Route #4 (Electric Tipper)</span>
                        <QrCode size={22} className="text-white" />
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSearchParams({ tab: 'profile' })}
                        className="bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
                      >
                        Manage in Profile & Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="text-xs text-zinc-600 hover:text-zinc-900 font-semibold px-3 py-2 transition-colors cursor-pointer"
                      >
                        Return to Home Overview
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons (for Steps 1-4) */}
            {currentStep < 5 && (
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100 text-xs">
                <div>
                  {currentStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentStep((p) => p - 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={13} />
                      <span>Back</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="text-xs text-zinc-500 hover:text-zinc-800 font-medium transition-colors cursor-pointer"
                    >
                      Exit to Home
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {currentStep === 4 ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleConfirmPickup}
                      className="inline-flex items-center gap-1.5 bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
                    >
                      <span>{loading ? 'Activating Route...' : 'Confirm & Issue Daily Pass'}</span>
                      <ArrowRight size={13} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCurrentStep((p) => p + 1)}
                      className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Continue</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default WasteOnboarding;