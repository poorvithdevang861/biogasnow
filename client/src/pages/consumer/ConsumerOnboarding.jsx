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
  Calendar,
  Clock,
  ChevronDown,
  ShieldCheck,
  QrCode,
  FileText,
  Phone,
  Check,
  TrendingDown,
  Sparkles,
  MapPin,
  Utensils,
  Gauge,
  HelpCircle,
  Plus,
  Minus,
  Wrench,
  Zap,
} from 'lucide-react';
import { api } from '../../api/client';
import { useProfile } from '../../context/ProfileContext';
import { CylinderDisplay } from '../../components/CylinderIcon';
import { tabContentVariants } from '../../utils/motion';

const STEPS = [
  { id: 1, title: 'LPG Baseline' },
  { id: 2, title: 'Delivery Mode' },
  { id: 3, title: 'Burner Safety' },
  { id: 4, title: 'Savings Contract' },
  { id: 5, title: 'Active Pass' },
];

export function ConsumerOnboarding() {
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

  // Concrete Operational State anchored on Bhojanam Canteen Persona
  const [canteenName, setCanteenName] = useState(activeProfile?.name || 'Bhojanam Canteen');
  const [monthlyCylinders, setMonthlyCylinders] = useState(10); // 10 commercial 19kg cylinders/month
  const [lpgPricePerCylinder, setLpgPricePerCylinder] = useState(1850); // Current commercial LPG rate
  const [biogasPricePerCylinderEquiv, setBiogasPricePerCylinderEquiv] = useState(1100); // 41% cheaper
  const [deliveryMode, setDeliveryMode] = useState('piped'); // 'piped' | 'cylinders'
  const [burnerCount, setBurnerCount] = useState(3);
  const [dailyCookingHours, setDailyCookingHours] = useState(9);
  const [location, setLocation] = useState(activeProfile?.location || 'Koramangala, Bengaluru');
  const [kitchenFloor, setKitchenFloor] = useState('Ground floor commercial kitchen with exterior wall line');
  const [contactPerson, setContactPerson] = useState('Suresh Nair (Head Chef & Owner)');
  const [contactPhone, setContactPhone] = useState('+91 98220 54321');
  const [contactEmail, setContactEmail] = useState('canteen@bhojanam.in');

  // Live subscription reserve state for Profile Tab
  const [cylinderReserve, setCylinderReserve] = useState(4);

  // Calculations
  const currentMonthlyLpgBill = monthlyCylinders * lpgPricePerCylinder; // e.g. 10 * 1850 = ₹18,500
  const projectedBiogasBill = monthlyCylinders * biogasPricePerCylinderEquiv; // 10 * 1100 = ₹11,000
  const monthlySavings = currentMonthlyLpgBill - projectedBiogasBill; // ₹7,500
  const annualSavings = monthlySavings * 12; // ₹90,000
  const savingsPercent = Math.round((monthlySavings / currentMonthlyLpgBill) * 100); // ~41%
  const requiredBiogasM3Day = ((monthlyCylinders * 19) / 0.45 / 30).toFixed(1);

  // Sync profile when context changes
  useEffect(() => {
    if (activeProfile?.name) {
      setCanteenName(activeProfile.name);
    }
    if (activeProfile?.location) {
      setLocation(activeProfile.location);
    }
  }, [activeProfile]);

  // Load past enquiries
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
        name: canteenName,
        location,
      });
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handlePresetSelect = (cylinders, name) => {
    setMonthlyCylinders(cylinders);
    if (name) setCanteenName(name);
  };

  const adjustCylinders = (delta) => {
    setMonthlyCylinders((prev) => Math.max(1, Math.min(50, prev + delta)));
  };

  const adjustBurners = (delta) => {
    setBurnerCount((prev) => Math.max(1, Math.min(10, prev + delta)));
  };

  const handleConfirmSubscription = async () => {
    setLoading(true);
    try {
      const payload = {
        fromProfile: activeProfile?.id || 'consumer-canteen-1',
        fromName: canteenName,
        summary: {
          role: 'consumer',
          application: 'Commercial Cooking Stoves & Steam Table',
          monthlyDemand: `${monthlyCylinders} commercial 19kg cylinders/month`,
          deliveryMode: deliveryMode === 'piped' ? 'Piped Micro-Grid Connection' : 'Swapped Biogas Cylinders',
          baselineLpgCost: `₹${currentMonthlyLpgBill.toLocaleString('en-IN')}/mo`,
          projectedSavings: `₹${monthlySavings.toLocaleString('en-IN')}/mo (${savingsPercent}%)`,
          location,
        },
        questions: `Contact: ${contactPerson} (${contactPhone}) · Kitchen: ${kitchenFloor} · Burners: ${burnerCount}`,
        contactPreference: 'Site audit & nozzle calibration visit',
      };

      const res = await api.post('/enquiries', payload);
      setEnquirySuccess(res?.data || { id: `BN-GAS-${Math.floor(1000 + Math.random() * 9000)}` });
      if (res?.data) {
        setSentEnquiries((prev) => [res.data, ...prev]);
      }
      setCurrentStep(5);
    } catch (err) {
      console.error('Subscription confirmation failed:', err);
      setEnquirySuccess({ id: `BN-GAS-${Math.floor(1000 + Math.random() * 9000)}` });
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
            <span>Clean Fuel Offtake Portal · Canteens & Commercial Eateries</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Cut commercial cooking gas expenses by 40%
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Replace 19 kg commercial LPG cylinders with continuous piped or swapped bio-methane. ₹0 upfront equipment investment.
          </p>
        </div>

        {sentEnquiries.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSentRequests(!showSentRequests)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors cursor-pointer"
          >
            <Clock size={13} className="text-zinc-500" />
            <span>Subscriptions ({sentEnquiries.length})</span>
            <ChevronDown size={13} className={`transition-transform ${showSentRequests ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Sent Requests Drawer */}
      {showSentRequests && (
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Active Fuel Offtake Subscriptions
            </h3>
            <span className="text-xs text-zinc-500">{sentEnquiries.length} active connection</span>
          </div>
          <div className="space-y-2">
            {sentEnquiries.map((req) => (
              <div key={req.id} className="p-3 rounded-lg bg-white border border-zinc-200 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-zinc-900 block">{req.summary?.monthlyDemand || '10 cylinders/mo'}</span>
                  <span className="text-[11px] text-zinc-500">
                    Connection #{req.id} · Displacing commercial LPG
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 font-semibold text-[11px] flex items-center gap-1">
                  <CheckCircle2 size={11} /> Fuel Supply Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: PROFILE & DETAILS VIEW                            */}
      {/* ======================================================== */}
      {activeTab === 'profile' ? (
        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Kitchen Fuel Contract & Meter Settings
              </h2>
              <p className="text-xs text-zinc-500">
                Manage your gas delivery schedule, reserve balance, and burner calibration records.
              </p>
            </div>
            {profileSaved && (
              <span className="self-start sm:self-auto text-xs font-semibold text-forest-900 bg-forest-50 border border-forest-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-forest-900" /> Changes saved
              </span>
            )}
          </div>

          {/* Live Fuel Status Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50 p-4 rounded-xl border border-zinc-200/70 text-xs">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Monthly Gas Demand</span>
              <span className="text-sm font-bold text-zinc-900">{monthlyCylinders} Cylinders/mo</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Delivery Mode</span>
              <span className="text-sm font-bold text-zinc-900 capitalize">{deliveryMode} Grid</span>
            </div>
            <div>
              <span className="text-[10px] text-forest-800 block uppercase font-semibold">Monthly Savings</span>
              <span className="text-sm font-bold text-forest-900">₹{monthlySavings.toLocaleString('en-IN')}/mo</span>
            </div>
            <div>
              <span className="text-[10px] text-forest-800 block uppercase font-semibold">Reserve In Stock</span>
              <span className="text-sm font-bold text-forest-900">{cylinderReserve} Cylinders</span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Establishment Name</label>
                <input
                  type="text"
                  value={canteenName}
                  onChange={(e) => setCanteenName(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Location / Neighborhood</label>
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
                <label className="font-semibold text-zinc-700 block">Monthly 19 kg Cylinders Displaced</label>
                <input
                  type="number"
                  value={monthlyCylinders}
                  onChange={(e) => setMonthlyCylinders(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Commercial Burners in Operation</label>
                <input
                  type="number"
                  value={burnerCount}
                  onChange={(e) => setBurnerCount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Delivery Pipeline Mechanism</label>
                <select
                  value={deliveryMode}
                  onChange={(e) => setDeliveryMode(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                >
                  <option value="piped">Piped Micro-Grid (Direct Line)</option>
                  <option value="cylinders">Swapped Bio-CNG Cylinders</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Contact Person / Kitchen Head</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Contact Phone Number</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-zinc-700 block">Kitchen Pipe Run & Safety Valve Notes</label>
              <input
                type="text"
                value={kitchenFloor}
                onChange={(e) => setKitchenFloor(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
              />
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 py-2 px-3 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                ← Return to Fuel Sizing Calculator
              </button>

              <button
                type="submit"
                className="bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Save Settings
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
              <span className="text-xs text-zinc-400">Persona: Bhojanam Canteen</span>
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
                {/* STEP 1: Current Commercial LPG Baseline              */}
                {/* ---------------------------------------------------- */}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 1 · Monthly Fuel Consumption
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        How many 19 kg commercial LPG cylinders do you burn every month?
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Select a commercial canteen preset or adjust your exact monthly cylinder consumption.
                      </p>
                    </div>

                    {/* Presets */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { count: 4, label: 'Cafe / Tea Stall', name: 'Bhojanam Express' },
                        { count: 10, label: 'Canteen (Default)', name: 'Bhojanam Canteen' },
                        { count: 20, label: 'Busy Restaurant', name: 'Bhojanam Rasoi' },
                        { count: 40, label: 'Hostel / Campus Mess', name: 'Central Campus Mess' },
                      ].map((preset) => {
                        const isSelected = monthlyCylinders === preset.count;
                        return (
                          <div
                            key={preset.count}
                            onClick={() => handlePresetSelect(preset.count, preset.name)}
                            className={`p-3 rounded-xl border text-center transition-all cursor-pointer space-y-1 ${
                              isSelected
                                ? 'border-forest-900 bg-forest-900 text-white shadow-xs'
                                : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 text-zinc-800'
                            }`}
                          >
                            <span className="text-base font-bold block tabular-nums">{preset.count} Cylinders</span>
                            <span className={`text-[11px] block font-medium ${isSelected ? 'text-forest-100' : 'text-zinc-700'}`}>
                              {preset.label}
                            </span>
                            <span className={`text-[10px] block ${isSelected ? 'text-forest-200' : 'text-zinc-500'}`}>
                              ₹{(preset.count * 1850).toLocaleString('en-IN')}/mo LPG
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Visual Physical Cylinder Group with Quick Adjusters */}
                    <div className="p-4 rounded-xl bg-forest-50/40 border border-forest-200/80 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-forest-950 uppercase tracking-wider">
                          19 kg Commercial Cylinders ({monthlyCylinders} Cylinders Target)
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustCylinders(-1)}
                            className="w-6 h-6 rounded-md bg-white border border-forest-200 flex items-center justify-center text-forest-900 hover:bg-forest-50 transition-colors cursor-pointer"
                            title="Decrease cylinders"
                          >
                            <Minus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustCylinders(1)}
                            className="w-6 h-6 rounded-md bg-white border border-forest-200 flex items-center justify-center text-forest-900 hover:bg-forest-50 transition-colors cursor-pointer"
                            title="Increase cylinders"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>

                      <div className="py-2">
                        <CylinderDisplay count={monthlyCylinders} size={30} showLabel={false} cylinderClassName="text-forest-900" />
                      </div>

                      <div className="flex items-center justify-between border-t border-forest-200/60 pt-2 text-xs">
                        <span className="text-zinc-700">
                          Current LPG spend: <strong className="text-zinc-900">₹{currentMonthlyLpgBill.toLocaleString('en-IN')}/mo</strong>
                        </span>
                        <span className="text-forest-900 font-bold bg-white px-2 py-0.5 rounded border border-forest-200">
                          Save ₹{monthlySavings.toLocaleString('en-IN')}/mo with BiogasNow
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 2: Delivery Mode (Piped vs Swapped Cylinders)   */}
                {/* ---------------------------------------------------- */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 2 · Gas Supply Infrastructure
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Choose how clean biogas is delivered to your burners
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Both methods supply scrubbed, odor-free methane fuel calibrated for commercial woks and cauldrons.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Option A: Piped Grid */}
                      <div
                        onClick={() => setDeliveryMode('piped')}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 text-left ${
                          deliveryMode === 'piped'
                            ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900">Piped Micro-Grid (Recommended)</span>
                          <span className="text-[10px] font-bold text-forest-900 bg-forest-100 px-2 py-0.5 rounded">
                            Uninterrupted
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Piped low-pressure bio-methane delivered directly from the neighborhood micro-digester hub via external yellow line.
                        </p>
                        <ul className="space-y-1.5 text-[11px] text-zinc-600 border-t border-forest-200/40 pt-2">
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Zero cylinder lifting or storage required</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Smart digital flow meter (pay per m³ consumed)</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Continuous 24/7 flame pressure, zero runouts</span>
                          </li>
                        </ul>
                      </div>

                      {/* Option B: Swapped Cylinders */}
                      <div
                        onClick={() => setDeliveryMode('cylinders')}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 text-left ${
                          deliveryMode === 'cylinders'
                            ? 'border-forest-900 bg-forest-50/60 shadow-xs ring-1 ring-forest-900'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900">Swapped Biogas Cylinders</span>
                          <span className="text-[10px] font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded">
                            Flexible
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Compressed scrubbed bio-methane supplied in dedicated 19kg-equivalent cylinders swapped weekly on schedule.
                        </p>
                        <ul className="space-y-1.5 text-[11px] text-zinc-600 border-t border-zinc-200/40 pt-2">
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Drop-in swap for existing LPG cylinder manifolds</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>₹1,100 per cylinder (vs ₹1,850 commercial LPG)</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Weekly auto-replenishment with 2-cylinder buffer</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 3: Burner Nozzle Reaming & Kitchen Safety Check */}
                {/* ---------------------------------------------------- */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 3 · Burner Calibration & Safety
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Free burner nozzle calibration & kitchen audit
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Our technician reams existing brass jets from 1.2mm to 2.5mm on site in 30 minutes for an intense, soot-free blue flame.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Interactive Burner Orifice Calibration Widget */}
                      <div className="p-4 rounded-xl bg-forest-50/40 border border-forest-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-forest-900 font-bold">
                            <Wrench size={15} />
                            <span>Burner Jets Calibration (Free)</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => adjustBurners(-1)}
                              className="w-5 h-5 rounded bg-white border border-forest-200 flex items-center justify-center text-forest-900 cursor-pointer"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="font-bold text-forest-900 px-1">{burnerCount} Burners</span>
                            <button
                              type="button"
                              onClick={() => adjustBurners(1)}
                              className="w-5 h-5 rounded bg-white border border-forest-200 flex items-center justify-center text-forest-900 cursor-pointer"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        </div>

                        {/* Visual Jet Diagram */}
                        <div className="p-3 bg-white rounded-lg border border-forest-200 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-zinc-500">LPG Orifice: 1.2mm</span>
                            <ArrowRight size={12} className="text-forest-600" />
                            <span className="font-bold text-forest-900">Biogas Orifice: 2.5mm</span>
                          </div>
                          <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden flex">
                            <div className="w-1/3 bg-zinc-300" />
                            <div className="w-2/3 bg-forest-800" />
                          </div>
                          <span className="text-[10px] text-forest-800 block">
                            Matches stoichiometric air-fuel ratio for zero soot and high heat.
                          </span>
                        </div>
                      </div>

                      {/* Safety Checklist */}
                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-zinc-900 font-bold">
                          <ShieldCheck size={15} className="text-forest-800" />
                          <span>Mandatory Safety System</span>
                        </div>
                        <ul className="space-y-1.5 text-zinc-600">
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Dual automatic solenoid shut-off valve installed</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>Digital methane sniffer with audio buzzer alarm</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check size={12} className="text-forest-900" />
                            <span>PESO compliant flame arrestor on supply manifold</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <label className="font-semibold text-zinc-700 block">Kitchen Location & Pipe Run Notes:</label>
                      <input
                        type="text"
                        value={kitchenFloor}
                        onChange={(e) => setKitchenFloor(e.target.value)}
                        className="w-full p-2.5 rounded-lg bg-white border border-zinc-300 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-forest-900"
                        placeholder="e.g. Ground floor kitchen, 15m distance from rear courtyard"
                      />
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 4: Financial Proposal & Savings Contract        */}
                {/* ---------------------------------------------------- */}
                {currentStep === 4 && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                        Step 4 · Financial Breakdown
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                        Side-by-side fuel expenditure comparison
                      </h2>
                      <p className="text-xs text-zinc-500">
                        See your guaranteed monthly operational savings under the circular fuel contract.
                      </p>
                    </div>

                    {/* Side-by-Side Comparison Box */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Old LPG Box */}
                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                            Current Commercial LPG
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-500 bg-white px-2 py-0.5 rounded border border-zinc-200">
                            Fossil Fuel
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-2xl font-bold text-zinc-900 block tabular-nums">
                            ₹{currentMonthlyLpgBill.toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-zinc-500"> / month</span>
                          </span>
                          <span className="text-xs text-zinc-500 block">
                            {monthlyCylinders} cylinders @ ₹{lpgPricePerCylinder}/cylinder
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-600 border-t border-zinc-200 pt-2 space-y-1">
                          <div>• Unpredictable price volatility</div>
                          <div>• Security deposits for physical cylinders</div>
                          <div>• Empty cylinder delivery delays</div>
                        </div>
                      </div>

                      {/* New Biogas Box */}
                      <div className="p-4 rounded-xl bg-forest-50/60 border border-forest-300 space-y-3 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-forest-950 uppercase tracking-wider">
                            BiogasNow Clean Supply
                          </span>
                          <span className="text-[10px] font-bold text-forest-900 bg-forest-100 px-2 py-0.5 rounded border border-forest-200">
                            Save {savingsPercent}%
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-2xl font-bold text-forest-950 block tabular-nums">
                            ₹{projectedBiogasBill.toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-forest-800"> / month</span>
                          </span>
                          <span className="text-xs text-forest-800 block">
                            {monthlyCylinders} equivalent @ ₹{biogasPricePerCylinderEquiv}/cylinder
                          </span>
                        </div>
                        <div className="text-[11px] text-forest-900 border-t border-forest-200 pt-2 space-y-1 font-medium">
                          <div className="flex items-center gap-1.5 font-bold">
                            <CheckCircle2 size={13} className="text-forest-900" />
                            <span>Direct cash savings: ₹{monthlySavings.toLocaleString('en-IN')} / month</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-bold">
                            <CheckCircle2 size={13} className="text-forest-900" />
                            <span>Annual fuel savings: ₹{annualSavings.toLocaleString('en-IN')} / year</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-bold">
                            <CheckCircle2 size={13} className="text-forest-900" />
                            <span>₹0 upfront plant lock-in (pay per cooking unit)</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------------------------- */}
                {/* STEP 5: Subscription Pass & Connection Audit Date    */}
                {/* ---------------------------------------------------- */}
                {currentStep === 5 && (
                  <div className="space-y-5 text-center">
                    <div className="w-12 h-12 rounded-full bg-forest-50 border border-forest-200 flex items-center justify-center mx-auto text-forest-900">
                      <CheckCircle2 size={28} className="stroke-[2.2]" />
                    </div>

                    <div className="space-y-1 max-w-md mx-auto">
                      <span className="text-xs font-bold text-forest-900 uppercase tracking-wider">
                        Subscription Issued
                      </span>
                      <h3 className="text-xl font-bold text-zinc-900">Biogas Connection Activated!</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        Your commercial fuel contract is active. Our gas technician has been scheduled for kitchen nozzle calibration and safety valve fitting.
                      </p>
                    </div>

                    {/* High-Fidelity Tactical Fuel Pass */}
                    <div className="max-w-md mx-auto p-5 rounded-2xl bg-zinc-900 text-white text-left shadow-xl space-y-4 relative overflow-hidden border border-zinc-800">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center text-white font-bold text-xs">
                            BG
                          </div>
                          <div>
                            <span className="text-xs font-bold block">{canteenName}</span>
                            <span className="text-[10px] text-zinc-400 block">{location}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-400 block">Account ID</span>
                          <span className="font-mono text-xs text-forest-300 font-bold">{enquirySuccess?.id || 'BN-GAS-8842'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Monthly Quota</span>
                          <span className="font-bold text-zinc-100">{monthlyCylinders} Cylinders / mo</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Supply Line</span>
                          <span className="font-bold text-zinc-100 capitalize">{deliveryMode} Grid</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Monthly Bill</span>
                          <span className="font-bold text-forest-300">₹{projectedBiogasBill.toLocaleString('en-IN')}/mo</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Monthly Savings</span>
                          <span className="font-bold text-forest-300">₹{monthlySavings.toLocaleString('en-IN')}/mo</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
                        <span>Technician Visit: Scheduled Tomorrow 10:00 AM</span>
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
                      onClick={handleConfirmSubscription}
                      className="inline-flex items-center gap-1.5 bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
                    >
                      <span>{loading ? 'Activating Contract...' : 'Confirm & Activate Fuel Supply'}</span>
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

export default ConsumerOnboarding;