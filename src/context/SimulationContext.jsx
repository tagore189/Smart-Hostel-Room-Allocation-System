import React, { createContext, useContext, useState } from 'react';

const SimulationContext = createContext();

export function useSimulation() {
  return useContext(SimulationContext);
}

export function SimulationProvider({ children }) {
  // ── Allocation Engine State ──
  const [allocationServers, setAllocationServers] = useState([]);
  const [allocationFiles, setAllocationFiles] = useState([]);
  const [allocationAlgorithmUsed, setAllocationAlgorithmUsed] = useState('');
  const [allocationRanOnce, setAllocationRanOnce] = useState(false);

  // ── Paging Engine State ──
  const [pagingConfig, setPagingConfig] = useState({ pageSize: 0, memorySize: 0, totalFrames: 0 });
  const [pagingPageTable, setPagingPageTable] = useState([]);
  const [pagingFrames, setPagingFrames] = useState([]);
  const [pagingRanOnce, setPagingRanOnce] = useState(false);

  // ── Replacement Engine State ──
  const [cacheHits, setCacheHits] = useState(0);
  const [cacheMisses, setCacheMisses] = useState(0);
  const [replacementFaultsTrend, setReplacementFaultsTrend] = useState([]);
  const [replacementAlgorithmUsed, setReplacementAlgorithmUsed] = useState('');
  const [replacementRanOnce, setReplacementRanOnce] = useState(false);
  const [replacementHistory, setReplacementHistory] = useState([]);

  return (
    <SimulationContext.Provider value={{
      // Allocation
      allocationServers, setAllocationServers,
      allocationFiles, setAllocationFiles,
      allocationAlgorithmUsed, setAllocationAlgorithmUsed,
      allocationRanOnce, setAllocationRanOnce,

      // Paging
      pagingConfig, setPagingConfig,
      pagingPageTable, setPagingPageTable,
      pagingFrames, setPagingFrames,
      pagingRanOnce, setPagingRanOnce,

      // Replacement
      cacheHits, setCacheHits,
      cacheMisses, setCacheMisses,
      replacementFaultsTrend, setReplacementFaultsTrend,
      replacementAlgorithmUsed, setReplacementAlgorithmUsed,
      replacementRanOnce, setReplacementRanOnce,
      replacementHistory, setReplacementHistory,
    }}>
      {children}
    </SimulationContext.Provider>
  );
}
