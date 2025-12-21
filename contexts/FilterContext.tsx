import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSavedFilters, applyFiltersAndSearch } from '../src/utils/filterApi';

interface FilterState {
  ageRange: { min: number; max: number };
  height: { min: number; max: number };
  religion: string;
  education: string;
  relationshipGoal: string;
  gender: string;
  distance: number;
}

interface FilterContextType {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  filteredProfiles: any[];
  isLoading: boolean;
  applyFilters: () => Promise<void>;
  resetFilters: () => void;
  loadSavedFilters: () => Promise<void>;
}

const defaultFilters: FilterState = {
  ageRange: { min: 18, max: 50 },
  height: { min: 4.0, max: 7.0 },
  religion: 'any',
  education: 'any',
  relationshipGoal: 'any',
  gender: 'everyone',
  distance: 25,
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};

interface FilterProviderProps {
  children: React.ReactNode;
}

export const FilterProvider: React.FC<FilterProviderProps> = ({ children }) => {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [filteredProfiles, setFilteredProfiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved filters on component mount
  useEffect(() => {
    loadSavedFilters();
  }, []);

  const loadSavedFilters = async () => {
    try {
      setIsLoading(true);
      const result = await getSavedFilters() as any;
      
      if (result.success && result.filters) {
        setFilters(result.filters);
        console.log('✅ Loaded saved filters:', result.filters);
      }
    } catch (error) {
      console.error('❌ Error loading saved filters:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Applying filters:', filters);
      
      const result = await applyFiltersAndSearch(filters) as any;
      
      if (result.success) {
        setFilteredProfiles(result.profiles || []);
        console.log(`✅ Filters applied, got ${result.profiles?.length || 0} profiles`);
      } else {
        console.error('❌ Failed to apply filters:', result.message);
        setFilteredProfiles([]);
      }
    } catch (error) {
      console.error('❌ Error applying filters:', error);
      setFilteredProfiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetFilters = () => {
    console.log('🔄 Resetting filters to default');
    setFilters(defaultFilters);
    setFilteredProfiles([]);
  };

  const contextValue: FilterContextType = {
    filters,
    setFilters,
    filteredProfiles,
    isLoading,
    applyFilters,
    resetFilters,
    loadSavedFilters,
  };

  return (
    <FilterContext.Provider value={contextValue}>
      {children}
    </FilterContext.Provider>
  );
};

export default FilterContext;
