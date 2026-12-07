'use client';

import React, { createContext, useContext, useCallback, useSyncExternalStore, ReactNode } from 'react';
import { DEFAULT_VACANCY_FILTERS, VacancyFiltersState } from '@/lib/vacancyFilters';

const STORAGE_KEY = 'jf_vacancy_filters';

interface VacancyFilterContextType {
  filters: VacancyFiltersState;
  setFilters: (next: Partial<VacancyFiltersState>, options?: { replace?: boolean }) => void;
  clearFilters: () => void;
}

const VacancyFilterContext = createContext<VacancyFilterContextType | undefined>(undefined);

let memoryFilters: VacancyFiltersState = DEFAULT_VACANCY_FILTERS;
let isStoreInitialized = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function normalizeFilters(raw: Partial<VacancyFiltersState>): VacancyFiltersState {
  return {
    keyword: typeof raw.keyword === 'string' ? raw.keyword : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    jobType: typeof raw.jobType === 'string' ? raw.jobType : '',
    filter: typeof raw.filter === 'string' ? raw.filter : '',
    category: typeof raw.category === 'string' ? raw.category : '',
  };
}

function initFromSessionStorage(): VacancyFiltersState {
  if (isStoreInitialized || typeof window === 'undefined') {
    return memoryFilters;
  }
  isStoreInitialized = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      memoryFilters = normalizeFilters(JSON.parse(raw) as Partial<VacancyFiltersState>);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  return memoryFilters;
}

function persistFilters(next: VacancyFiltersState): void {
  isStoreInitialized = true;
  memoryFilters = next;
  if (typeof window !== 'undefined') {
    try {
      const isEmpty =
        !next.keyword &&
        !next.location &&
        !next.jobType &&
        !next.filter &&
        !next.category;
      if (isEmpty) {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }
  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): VacancyFiltersState {
  return initFromSessionStorage();
}

function getServerSnapshot(): VacancyFiltersState {
  return DEFAULT_VACANCY_FILTERS;
}

export function VacancyFilterProvider({ children }: { children: ReactNode }) {
  const filters = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setFilters = useCallback(
    (next: Partial<VacancyFiltersState>, options?: { replace?: boolean }) => {
      const current = initFromSessionStorage();
      const base = options?.replace ? DEFAULT_VACANCY_FILTERS : current;
      persistFilters(normalizeFilters({ ...base, ...next }));
    },
    []
  );

  const clearFilters = useCallback(() => {
    persistFilters(DEFAULT_VACANCY_FILTERS);
  }, []);

  return (
    <VacancyFilterContext.Provider
      value={{
        filters,
        setFilters,
        clearFilters,
      }}
    >
      {children}
    </VacancyFilterContext.Provider>
  );
}

export function useVacancyFilters(): VacancyFilterContextType {
  const context = useContext(VacancyFilterContext);
  if (!context) {
    throw new Error('useVacancyFilters must be used within a VacancyFilterProvider');
  }
  return context;
}
