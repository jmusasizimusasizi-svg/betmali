import { create } from 'zustand';

export interface BetslipItem {
  matchId: number;
  selection: string; // '1', 'X', '2', 'Over', 'Under', etc.
  odds: number;
  matchInfo: {
    homeTeam: string;
    awayTeam: string;
    league: string;
    startTime: string;
  };
}

interface BetslipState {
  items: BetslipItem[];
  stake: number;
  addItem: (item: BetslipItem) => void;
  removeItem: (matchId: number, selection: string) => void;
  clear: () => void;
  setStake: (stake: number) => void;
  isOpen: boolean;
  toggleOpen: () => void;
}

export const useBetslip = create<BetslipState>((set) => ({
  items: [],
  stake: 10,
  isOpen: true,
  addItem: (item) => set((state) => {
    // Prevent duplicate bets on same match+selection
    const exists = state.items.find(
      (i) => i.matchId === item.matchId && i.selection === item.selection
    );
    if (exists) return state;
    
    // Remove any existing selections from the same match
    const filteredItems = state.items.filter(
      (i) => i.matchId !== item.matchId
    );
    
    return { items: [...filteredItems, item], isOpen: true };
  }),
  removeItem: (matchId, selection) => set((state) => ({
    items: state.items.filter(
      (i) => !(i.matchId === matchId && i.selection === selection)
    ),
  })),
  clear: () => set({ items: [] }),
  setStake: (stake) => set({ stake }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
}));
