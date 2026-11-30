import React, { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import {
  Leaf,
  Flame,
  ArrowRight,
  ChevronDown,
  Droplets,
  Sparkles,
  Utensils,
  CheckCircle2,
  TrendingDown,
  ShieldCheck,
  RefreshCw,
  Gauge,
  MapPin,
  Clock,
  ArrowUpRight,
  Check,
  Building2,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { CylinderDisplay } from '../components/CylinderIcon';

export function Home() {
  const { setProfileById } = useProfile();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const sliderId = useId();

  // Interactive Persona Hero Toggle: 'waste' | 'consumer'
  const [heroPerspective, setHeroPerspective] = useState('waste');

  // Interactive Circular Pipeline Step Inspector
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  // Live Simulator State
  const [dailyWasteKg, setDailyWasteKg] = useState(150); // Default to Annapurna Kitchens baseline

  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const handleRoleSelect = (profileId, routePath) => {
    setProfileById(profileId);
    navigate(routePath);
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  // Preset operations
  const presets = [
    { label: 'Cafe / Stall', kg: 30, cylinders: 2 },
    { label: 'Annapurna Kitchens', kg: 150, cylinders: 8 },
    { label: 'Bhojanam Canteen', kg: 250, cylinders: 14 },
    { label: 'Campus Mess', kg: 500, cylinders: 27 },
  ];

  // Dynamic calculations based on MNRE conversion benchmarks
  const lpgCylindersMonth = Math.max(1, Math.round((dailyWasteKg * 0.12 * 30 * 0.45) / 19));
  const mealsCooked = Math.round(dailyWasteKg * 3.5);
  const burnerHours = ((dailyWasteKg * 0.12) / 2.6).toFixed(1);
  const monthlySavingsRs = (lpgCylindersMonth * 750).toLocaleString('en-IN'); // ₹750 discount per cylinder vs ₹1850 LPG
  const compostKg = Math.round(dailyWasteKg * 0.2);
  const haulageFeesSaved = (dailyWasteKg * 4 * 30).toLocaleString('en-IN'); // ₹4/kg private tipping fee

  // Circular Pipeline 4 Stages
  const pipelineStages = [
    {
      id: 0,
      badge: 'Feedstock Supply',
      title: 'Kitchen Scraps',
      sub: 'Source segregation at commercial kitchens',
      input: '150 kg/day vegetable trimmings, cooked food, rice, and dals',
      process: 'Sanitized 30L green bin morning collection; zero plastic contamination',
      outcome: '₹18,000/mo garbage tipping fees eliminated for kitchens',
      icon: Leaf,
    },
    {
      id: 1,
      badge: 'Biological Conversion',
      title: 'Airtight Micro-Digester',
      sub: 'Sealed anaerobic microbial fermentation',
      input: 'Daily slurried organic matter fed into temperature-controlled vessel',
      process: 'Mesophilic bacteria break down organics in sealed chamber with zero odor',
      outcome: 'Generates 18 m³/day raw biogas + nutrient-rich bio-slurry',
      icon: RefreshCw,
    },
    {
      id: 2,
      badge: 'Gas Upgrading',
      title: 'Scrubbed Bio-Methane',
      sub: 'H₂S removal & moisture condensation',
      input: 'Raw bio-gas enriched to 95%+ pure methane',
      process: 'Dry iron-sponge filtration removes sulfur; moisture separator cools gas',
      outcome: 'Odorless, high-calorific fuel calibrated to match commercial LPG heat',
      icon: Gauge,
    },
    {
      id: 3,
      badge: 'Clean Offtake',
      title: 'Commercial Cooking Flame',
      sub: 'Piped low-pressure line to eateries',
      input: 'Direct pipeline or swapped 19kg-equivalent cylinders to canteens',
      process: 'Free burner nozzle jet reaming from 1.2mm to 2.5mm for clean blue flame',
      outcome: '41% cheaper fuel bills (₹7,500/mo net cash saved per 10 cylinders)',
      icon: Flame,
    },
  ];

  const currentStage = pipelineStages[activeStageIndex];

  const faqs = [
    {
      q: 'Will the micro-digester or collection process smell or attract pests?',
      a: 'No. Anaerobic digestion occurs entirely inside sealed vessels. Odor only happens when organic waste rots in open contact with air. Bins are airtight and swapped daily, eliminating municipal bin odors.',
    },
    {
      q: 'Can a restaurant or canteen directly replace commercial 19 kg LPG cylinders?',
      a: 'Yes. 150 kg of daily food waste yields enough clean bio-methane to replace 8 to 10 commercial 19 kg LPG cylinders every month. Piped supply provides continuous flame pressure with zero cylinder handling.',
    },
    {
      q: 'Do kitchens need to buy brand-new cooking stoves?',
      a: 'No. Our certified technician reams existing brass burner nozzles (enlarging the orifice from 1.2mm to 2.5mm) on site in 30 minutes for free, delivering an intense soot-free blue flame on your current stoves.',
    },
    {
      q: 'What is the upfront capital cost for kitchens and eateries?',
      a: '₹0. Under our decentralized subscription model, there are no plant purchase costs or asset lock-in. Waste generators get free waste pickup, and eateries pay only for the gas consumed at a 41% discount.',
    },
  ];

  return (
    <div className="space-y-16 py-2 text-zinc-900 font-sans">
      {/* ======================================================== */}
      {/* 1. HERO SECTION: Interactive Perspective Switcher        */}
      {/* ======================================================== */}
      <section className="text-center space-y-6 pt-2">
        <div className="space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-forest-900 bg-forest-50 px-3 py-1 rounded-full border border-forest-200/80">
            <span className="w-2 h-2 rounded-full bg-forest-800 animate-pulse" />
            <span>Decentralized Circular Fuel Loop · Bengaluru Cluster</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.12]">
            Food scraps in. <br className="hidden sm:inline" />
            <span className="text-forest-900">Clean cooking flame</span> out.
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-lg mx-auto">
            Zero-cost waste collection connects directly with 41% cheaper commercial cooking gas in one closed neighborhood loop.
          </p>
        </div>

        {/* HERO INTERACTIVE PERSPECTIVE CARD */}
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-zinc-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
          {/* Top Toggle Switch */}
          <div className="grid grid-cols-2 p-1.5 bg-zinc-100/90 border-b border-zinc-200/70 text-xs font-medium">
            <button
              type="button"
              onClick={() => setHeroPerspective('waste')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all cursor-pointer font-semibold ${
                heroPerspective === 'waste'
                  ? 'bg-white text-forest-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Leaf size={14} className={heroPerspective === 'waste' ? 'text-forest-900' : 'text-zinc-400'} />
              <span>I Have Kitchen Waste</span>
            </button>

            <button
              type="button"
              onClick={() => setHeroPerspective('consumer')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all cursor-pointer font-semibold ${
                heroPerspective === 'consumer'
                  ? 'bg-white text-forest-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Flame size={14} className={heroPerspective === 'consumer' ? 'text-forest-900' : 'text-zinc-400'} />
              <span>I Need Cooking Gas</span>
            </button>
          </div>

          {/* Interactive Card Body */}
          <div className="p-6 text-left space-y-5">
            {heroPerspective === 'waste' ? (
              /* WASTE PROVIDER PERSPECTIVE */
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-800">
                      Anchor Persona: Annapurna Kitchens
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-zinc-900">
                      Commercial Kitchen · 150 kg/day Food Scraps
                    </h3>
                  </div>
                  <span className="self-start sm:self-auto text-xs font-bold text-forest-900 bg-forest-50 border border-forest-200 px-2.5 py-1 rounded-full">
                    ₹0 Daily Pickup Fee
                  </span>
                </div>

                {/* 3 Visual Metric Blocks */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Bins Handled</span>
                    <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">5 Green Bins</span>
                    <span className="text-[11px] text-zinc-500 block">30L food bins / day</span>
                  </div>

                  <div className="p-3 rounded-xl bg-forest-50/50 border border-forest-200/80">
                    <span className="text-[10px] text-forest-800 uppercase font-semibold block">Haulage Bill Saved</span>
                    <span className="text-base sm:text-lg font-bold text-forest-900 tabular-nums">₹18,000/mo</span>
                    <span className="text-[11px] text-forest-700 block">Eliminate ₹4/kg tipper</span>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Fuel Created</span>
                    <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">~8 Cylinders</span>
                    <span className="text-[11px] text-zinc-500 block">Commercial LPG equiv</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-forest-900" />
                    Daily 06:30 AM morning route pickup in Indiranagar
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('waste-restaurant-1', '/waste-provider')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Launch Waste Generator Flow</span>
                    <ArrowRight size={14} className="stroke-[2]" />
                  </button>
                </div>
              </div>
            ) : (
              /* BIOGAS CONSUMER PERSPECTIVE */
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-800">
                      Anchor Persona: Bhojanam Canteen
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-zinc-900">
                      Commercial Eatery · 10 Commercial 19 kg Cylinders/mo
                    </h3>
                  </div>
                  <span className="self-start sm:self-auto text-xs font-bold text-forest-900 bg-forest-50 border border-forest-200 px-2.5 py-1 rounded-full">
                    Save 41% on Gas
                  </span>
                </div>

                {/* 3 Visual Metric Blocks */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Old Fuel Spend</span>
                    <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">₹18,500/mo</span>
                    <span className="text-[11px] text-zinc-500 block">10 commercial LPG cyl.</span>
                  </div>

                  <div className="p-3 rounded-xl bg-forest-50/50 border border-forest-200/80">
                    <span className="text-[10px] text-forest-800 uppercase font-semibold block">Net Cash Savings</span>
                    <span className="text-base sm:text-lg font-bold text-forest-900 tabular-nums">₹7,500/mo</span>
                    <span className="text-[11px] text-forest-700 block">₹90,000 saved per year</span>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Supply Mode</span>
                    <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">Piped Line</span>
                    <span className="text-[11px] text-zinc-500 block">₹0 machinery deposit</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-forest-900" />
                    Free burner nozzle reaming for instant soot-free blue flame
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('consumer-canteen-1', '/consumer')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Launch Fuel Offtake Flow</span>
                    <ArrowRight size={14} className="stroke-[2]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. INTERACTIVE CIRCULAR PIPELINE (The "Super Creative" Diagram) */}
      {/* ======================================================== */}
      <section id="how-it-works" className="space-y-6 pt-4 scroll-mt-20">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
            Interactive System Flow
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
            How the decentralized circular loop works
          </h2>
          <p className="text-xs text-zinc-500">
            Click any stage below to inspect the transformation process in real-time.
          </p>
        </div>

        {/* 4 Interactive Node Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {pipelineStages.map((stage, idx) => {
            const isSelected = activeStageIndex === idx;
            const Icon = stage.icon;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 relative overflow-hidden ${
                  isSelected
                    ? 'border-forest-900 bg-white shadow-md ring-2 ring-forest-900/10'
                    : 'border-zinc-200/90 bg-white/70 hover:border-zinc-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    isSelected ? 'bg-forest-100 text-forest-900' : 'bg-zinc-100 text-zinc-600'
                  }`}>
                    0{idx + 1} · {stage.badge}
                  </span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isSelected ? 'bg-forest-900 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}>
                    <Icon size={14} />
                  </div>
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900">{stage.title}</h4>
                  <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">{stage.sub}</p>
                </div>

                {isSelected && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest-900" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Stage Live Inspector Drawer */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-forest-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-900 font-bold text-sm">
                0{activeStageIndex + 1}
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">{currentStage.title}</h3>
                <span className="text-xs text-forest-800 font-medium">{currentStage.sub}</span>
              </div>
            </div>
            <span className="self-start sm:self-auto text-xs font-semibold text-forest-900 bg-forest-50 px-2.5 py-1 rounded-full border border-forest-200">
              {currentStage.badge}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1 p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
              <span className="text-[10px] uppercase font-bold text-zinc-500 block">Material Input</span>
              <p className="text-zinc-800 font-medium leading-relaxed">{currentStage.input}</p>
            </div>

            <div className="space-y-1 p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
              <span className="text-[10px] uppercase font-bold text-zinc-500 block">Technical Processing</span>
              <p className="text-zinc-800 font-medium leading-relaxed">{currentStage.process}</p>
            </div>

            <div className="space-y-1 p-3 rounded-xl bg-forest-50/50 border border-forest-200/80">
              <span className="text-[10px] uppercase font-bold text-forest-800 block">Economic / Local Impact</span>
              <p className="text-forest-950 font-bold leading-relaxed">{currentStage.outcome}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. TWO WORKFLOWS ENTRY CARDS                             */}
      {/* ======================================================== */}
      <section id="workflows" className="space-y-6 pt-4 scroll-mt-20">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
            Choose Your Door
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Two Complementary Workflows
          </h2>
          <p className="text-xs text-zinc-500">
            Whether you generate food scraps or consume cooking gas, enter your dedicated portal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Workflow 1: Waste Provider */}
          <div
            onClick={() => handleRoleSelect('waste-restaurant-1', '/waste-provider')}
            className="p-6 rounded-2xl bg-white border border-zinc-200/90 hover:border-forest-700 hover:shadow-lg transition-all duration-200 flex flex-col justify-between cursor-pointer group shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest-900 bg-forest-50 px-2.5 py-1 rounded-md border border-forest-200/80">
                  Workflow 01 · Feedstock Generator
                </span>
                <div className="w-8 h-8 rounded-lg bg-forest-50 border border-forest-200/60 flex items-center justify-center text-forest-900 group-hover:scale-105 transition-transform">
                  <Leaf size={18} className="stroke-[1.75]" />
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-forest-800">For Cloud Kitchens, Hotels & Food Processors</span>
                <h3 className="text-lg font-bold text-zinc-900 group-hover:text-forest-950 transition-colors mt-0.5">
                  I have organic food scraps
                </h3>
                <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                  Eliminate commercial waste tipping fees. Schedule automated morning bin collection and convert peels & meal leftovers into verified local fuel credits.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100 text-xs">
                <div className="bg-zinc-50 p-2.5 rounded-lg border border-zinc-200/60">
                  <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Waste Clearance</span>
                  <span className="font-bold text-zinc-900">₹0 Daily Collection</span>
                </div>
                <div className="bg-forest-50/50 p-2.5 rounded-lg border border-forest-200/60">
                  <span className="text-[10px] text-forest-800 font-semibold block uppercase">Average Savings</span>
                  <span className="font-bold text-forest-900">Save ₹18,000 / month</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <span>Enter Waste Provider Portal</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Workflow 2: Biogas Consumer */}
          <div
            onClick={() => handleRoleSelect('consumer-canteen-1', '/consumer')}
            className="p-6 rounded-2xl bg-white border border-zinc-200/90 hover:border-forest-700 hover:shadow-lg transition-all duration-200 flex flex-col justify-between cursor-pointer group shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest-900 bg-forest-50 px-2.5 py-1 rounded-md border border-forest-200/80">
                  Workflow 02 · Clean Fuel Offtaker
                </span>
                <div className="w-8 h-8 rounded-lg bg-forest-50 border border-forest-200/60 flex items-center justify-center text-forest-900 group-hover:scale-105 transition-transform">
                  <Flame size={18} className="stroke-[1.75]" />
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-forest-800">For Canteens, Eateries & Commercial Kitchens</span>
                <h3 className="text-lg font-bold text-zinc-900 group-hover:text-forest-950 transition-colors mt-0.5">
                  I want clean commercial cooking gas
                </h3>
                <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                  Displace costly 19 kg commercial LPG cylinders with continuous piped bio-methane. ₹0 upfront equipment deposit with free burner nozzle calibration.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100 text-xs">
                <div className="bg-zinc-50 p-2.5 rounded-lg border border-zinc-200/60">
                  <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Cylinder Rate</span>
                  <span className="font-bold text-zinc-900">₹1,100 (vs ₹1,850 LPG)</span>
                </div>
                <div className="bg-forest-50/50 p-2.5 rounded-lg border border-forest-200/60">
                  <span className="text-[10px] text-forest-800 font-semibold block uppercase">Fuel Bill Cut</span>
                  <span className="font-bold text-forest-900">Save 41% (₹7,500/mo)</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <span>Enter Fuel Offtake Portal</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. LIVE SIMULATOR: Physical Cylinders & Flame Dials      */}
      {/* ======================================================== */}
      <section id="simulator" className="space-y-4 pt-4 scroll-mt-20">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
            Interactive Calculator
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Live Waste-to-Fuel & Savings Simulator
          </h2>
          <p className="text-xs text-zinc-500">
            Drag the slider to match your daily organic waste or fuel displacement target.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-medium">Quick Preset:</span>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => {
                  const isSelected = dailyWasteKg === p.kg;
                  return (
                    <button
                      key={p.kg}
                      type="button"
                      onClick={() => setDailyWasteKg(p.kg)}
                      className={`text-xs py-1 px-3 rounded-lg border transition-all cursor-pointer font-medium ${
                        isSelected
                          ? 'border-forest-900 bg-forest-900 text-white shadow-xs'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      {p.label} ({p.kg} kg)
                    </button>
                  );
                })}
              </div>
            </div>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              150 kg food scraps ≈ 8 commercial 19 kg cylinders / mo
            </span>
          </div>

          {/* Range Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor={sliderId} className="text-zinc-700 font-semibold">
                Daily organic scrap volume
              </label>
              <span className="text-base font-bold text-zinc-900 tabular-nums bg-zinc-100 px-3 py-0.5 rounded-lg border border-zinc-200">
                {dailyWasteKg} kg / day ({Math.ceil(dailyWasteKg / 30)} food bins)
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min="20"
              max="600"
              step="10"
              value={dailyWasteKg}
              onChange={(e) => setDailyWasteKg(Number(e.target.value))}
              className="w-full h-2.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-forest-900"
            />
          </div>

          {/* VISUAL RESULTS: CYLINDERS & FLAME METRICS */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
            {/* Visual Cylinder Group (6 cols) */}
            <div className="md:col-span-6 p-5 rounded-xl bg-forest-50/40 border border-forest-200/80 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-950">
                  Commercial 19 kg Cylinders Replaced
                </span>
                <span className="text-xs font-bold text-forest-900 bg-white px-2 py-0.5 rounded-md border border-forest-200">
                  Save ₹{monthlySavingsRs} / mo
                </span>
              </div>

              {/* Physical Cylinder Group */}
              <div className="py-2">
                <CylinderDisplay count={lpgCylindersMonth} size={30} showLabel={false} cylinderClassName="text-forest-900" />
              </div>

              <div className="border-t border-forest-200/60 pt-2 flex items-baseline justify-between text-xs">
                <span className="text-2xl font-bold text-forest-950 tabular-nums">
                  {lpgCylindersMonth} <span className="text-xs font-normal text-forest-800">commercial cylinders / month</span>
                </span>
                <span className="text-forest-800 font-medium">Zero fossil LPG</span>
              </div>
            </div>

            {/* Other 3 metrics (6 cols) */}
            <div className="md:col-span-6 grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex flex-col justify-between space-y-1">
                <div className="flex items-center gap-1 text-zinc-600 text-[11px] font-semibold">
                  <Flame size={14} className="text-forest-800 stroke-[2]" />
                  <span>Flame Hours</span>
                </div>
                <div>
                  <span className="text-xl font-bold text-zinc-900 block tabular-nums">
                    ~{burnerHours}
                  </span>
                  <span className="text-[11px] text-zinc-500 block">
                    burner hrs / day
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex flex-col justify-between space-y-1">
                <div className="flex items-center gap-1 text-zinc-600 text-[11px] font-semibold">
                  <Utensils size={14} className="text-forest-800 stroke-[2]" />
                  <span>Meals Cooked</span>
                </div>
                <div>
                  <span className="text-xl font-bold text-zinc-900 block tabular-nums">
                    {mealsCooked}
                  </span>
                  <span className="text-[11px] text-zinc-500 block">
                    hot meals / day
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex flex-col justify-between space-y-1">
                <div className="flex items-center gap-1 text-zinc-600 text-[11px] font-semibold">
                  <Droplets size={14} className="text-forest-800 stroke-[2]" />
                  <span>Fertilizer</span>
                </div>
                <div>
                  <span className="text-xl font-bold text-zinc-900 block tabular-nums">
                    {compostKg} <span className="text-xs font-normal text-zinc-500">kg</span>
                  </span>
                  <span className="text-[11px] text-zinc-500 block">
                    bio-slurry / day
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. BEFORE VS AFTER COMPARISON MATRIX                     */}
      {/* ======================================================== */}
      <section id="comparison" className="space-y-4 pt-4 scroll-mt-20">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
            Tangible Economics
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Old Linear System vs BiogasNow Circular Loop
          </h2>
          <p className="text-xs text-zinc-500">
            Side-by-side operational comparison for Indian kitchens and eateries.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)] text-xs">
          <div className="grid grid-cols-12 bg-zinc-100/90 p-3.5 font-semibold text-zinc-700 border-b border-zinc-200">
            <div className="col-span-4 sm:col-span-3">Operational Factor</div>
            <div className="col-span-4 sm:col-span-4 text-zinc-600">Old Linear System</div>
            <div className="col-span-4 sm:col-span-5 text-forest-900 font-bold">BiogasNow Circular Model</div>
          </div>

          <div className="divide-y divide-zinc-100">
            <div className="grid grid-cols-12 p-3.5 items-center">
              <div className="col-span-4 sm:col-span-3 font-semibold text-zinc-900">Waste Disposal Cost</div>
              <div className="col-span-4 sm:col-span-4 text-zinc-600">₹3–₹5/kg private tipper fees</div>
              <div className="col-span-4 sm:col-span-5 font-bold text-forest-900 flex items-center gap-1.5">
                <Check size={14} className="text-forest-900" /> ₹0 Free daily collection pass
              </div>
            </div>

            <div className="grid grid-cols-12 p-3.5 items-center">
              <div className="col-span-4 sm:col-span-3 font-semibold text-zinc-900">Cooking Fuel Price</div>
              <div className="col-span-4 sm:col-span-4 text-zinc-600">₹1,850 per 19 kg commercial cylinder</div>
              <div className="col-span-4 sm:col-span-5 font-bold text-forest-900 flex items-center gap-1.5">
                <Check size={14} className="text-forest-900" /> ₹1,100 equivalent (Save 41%)
              </div>
            </div>

            <div className="grid grid-cols-12 p-3.5 items-center">
              <div className="col-span-4 sm:col-span-3 font-semibold text-zinc-900">Capital Investment</div>
              <div className="col-span-4 sm:col-span-4 text-zinc-600">₹2,50,000+ plant purchase required</div>
              <div className="col-span-4 sm:col-span-5 font-bold text-forest-900 flex items-center gap-1.5">
                <Check size={14} className="text-forest-900" /> ₹0 Capex (Circular pay-per-cook)
              </div>
            </div>

            <div className="grid grid-cols-12 p-3.5 items-center">
              <div className="col-span-4 sm:col-span-3 font-semibold text-zinc-900">Burner Adaptation</div>
              <div className="col-span-4 sm:col-span-4 text-zinc-600">Requires replacing entire stove line</div>
              <div className="col-span-4 sm:col-span-5 font-bold text-forest-900 flex items-center gap-1.5">
                <Check size={14} className="text-forest-900" /> Free 30-min nozzle jet reaming
              </div>
            </div>

            <div className="grid grid-cols-12 p-3.5 items-center">
              <div className="col-span-4 sm:col-span-3 font-semibold text-zinc-900">Environmental Impact</div>
              <div className="col-span-4 sm:col-span-4 text-zinc-600">Open landfill rotting & methane leak</div>
              <div className="col-span-4 sm:col-span-5 font-bold text-forest-900 flex items-center gap-1.5">
                <Check size={14} className="text-forest-900" /> 100% airtight clean bio-methane
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. PRACTICAL FAQS ACCORDION                              */}
      {/* ======================================================== */}
      <section className="space-y-4 pt-4">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
            Frequently Asked Questions
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
            Practical Operational Answers
          </h2>
        </div>

        <div className="space-y-2 max-w-2xl mx-auto">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="rounded-xl border border-zinc-200/90 bg-white overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-4 text-left text-xs sm:text-sm font-semibold text-zinc-900 hover:text-zinc-700 transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-zinc-400 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180 text-forest-900' : ''}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={shouldReduceMotion ? false : { opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden px-4 pb-4 text-xs text-zinc-600 leading-relaxed border-t border-zinc-100 pt-2.5"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Home;