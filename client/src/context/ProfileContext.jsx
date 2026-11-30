import React, { createContext, useContext, useState, useEffect } from 'react';
import { getActiveProfileId, setActiveProfileId, api } from '../api/client';

// Baseline fallback profiles matching Indian seed data
export const FALLBACK_PROFILES = [
  {
    id: 'waste-restaurant-1',
    role: 'waste_provider',
    roleLabel: 'Waste Provider',
    name: 'Annapurna Kitchens',
    subtext: 'Commercial Kitchen · 150 kg/day organic food scraps',
    location: 'Indiranagar, Bengaluru',
  },
  {
    id: 'consumer-canteen-1',
    role: 'consumer',
    roleLabel: 'Biogas Consumer',
    name: 'Bhojanam Canteen',
    subtext: 'Commercial Eatery · 10 commercial LPG cylinders/mo replaced',
    location: 'Koramangala, Bengaluru',
  },
  {
    id: 'waste-kitchen-2',
    role: 'waste_provider',
    roleLabel: 'Waste Provider',
    name: 'Akshaya Community Kitchen',
    subtext: 'Community Kitchen · ~80 kg/day vegetable prep',
    location: 'Shivajinagar, Pune',
  },
  {
    id: 'consumer-household-1',
    role: 'consumer',
    roleLabel: 'Biogas Consumer',
    name: 'Gulmohar Greens Society',
    subtext: '36-Unit Residence · Central mess & hot water',
    location: 'Kothrud, Pune',
  },
];

const ProfileContext = createContext({
  activeProfile: FALLBACK_PROFILES[0],
  profiles: FALLBACK_PROFILES,
  setProfileById: () => {},
  loading: false,
});

export function ProfileProvider({ children }) {
  const [profiles, setProfiles] = useState(FALLBACK_PROFILES);
  const [activeProfileId, setActiveIdState] = useState(() => getActiveProfileId());
  const [loading, setLoading] = useState(true);

  // Fetch profiles from backend
  useEffect(() => {
    let isMounted = true;
    api.get('/profiles')
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data)) {
          // Format with subtext if needed
          const enriched = res.data.map((p) => {
            const fallback = FALLBACK_PROFILES.find((f) => f.id === p.id);
            return {
              ...p,
              subtext: fallback?.subtext || `${p.location} · ${p.roleLabel}`,
            };
          });
          setProfiles(enriched);
        }
      })
      .catch((err) => {
        console.warn('Using baseline fallback profiles:', err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const setProfileById = (id) => {
    setActiveProfileId(id);
    setActiveIdState(id);
  };

  const updateActiveProfile = (updates) => {
    setProfiles((prev) =>
      prev.map((p) => {
        if (p.id === activeProfile.id) {
          return { ...p, ...updates };
        }
        return p;
      })
    );
  };

  useEffect(() => {
    setActiveProfileId(activeProfile.id);
  }, [activeProfile.id]);

  return (
    <ProfileContext.Provider value={{ activeProfile, profiles, setProfileById, updateActiveProfile, loading }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}

export default ProfileContext;
