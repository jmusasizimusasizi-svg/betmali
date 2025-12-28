import { useBetslip } from "@/lib/store";
import { useCreateBet } from "@/hooks/use-bets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function Betslip() {
  const { items, stake, setStake, removeItem, clear } = useBetslip();
  const createBet = useCreateBet();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalOdds = items.reduce((acc, item) => acc * item.odds, 1);
  const potentialReturn = stake * totalOdds;

  const handlePlaceBet = async () => {
    if (items.length === 0) return;
    
    setIsSubmitting(true);
    try {
      await Promise.all(items.map(item => 
        createBet.mutateAsync({
          matchId: item.matchId,
          selection: item.selection,
          odds: item.odds.toFixed(2),
          stake: (stake / items.length).toFixed(2),
          status: 'pending'
        })
      ));
      
      toast({
        title: "Bets Placed!",
        description: `Return: €${potentialReturn.toFixed(2)}`,
        className: "bg-green-600 border-none text-white",
      });
      clear();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground text-[9px] p-4">
        <span className="text-2xl mb-2">🎫</span>
        <p className="font-medium">Your betslip is empty</p>
        <p className="text-[8px] opacity-60 mt-0.5">Select odds to start</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="p-2 border-b border-border/50 bg-secondary/20 flex justify-between items-center shrink-0 text-[9px]">
        <div className="flex items-center gap-1.5">
          <div className="bg-primary/20 text-primary w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold">
            {items.length}
          </div>
          <span className="font-bold">Combo Bet</span>
        </div>
        <button 
          onClick={clear}
          className="text-muted-foreground hover:text-destructive flex items-center gap-0.5 transition-colors"
        >
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* Bet Items */}
      <ScrollArea className="flex-1 overflow-auto">
        <div className="p-2 space-y-2">
          {items.map((item) => (
            <div key={`${item.matchId}-${item.selection}`} className="relative bg-secondary/30 rounded-lg p-2 border border-border/50 hover:border-primary/30 transition-colors group text-[9px]">
              <button
                onClick={() => removeItem(item.matchId, item.selection)}
                className="absolute top-1 right-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
              
              <div className="pr-5">
                <div className="flex items-baseline gap-1.5 mb-0.5">
                  <span className="text-primary font-bold text-[9px]">{item.selection}</span>
                  <span className="text-[8px] text-muted-foreground">@</span>
                  <span className="text-foreground font-bold text-[9px]">{item.odds.toFixed(3)}</span>
                </div>
                <div className="text-[8px] text-foreground/90 font-medium truncate">
                  {item.matchInfo.homeTeam} vs {item.matchInfo.awayTeam}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 bg-secondary/10 border-t border-border/50 space-y-3 shrink-0 text-[9px]">
        <div className="space-y-1.5">
          <div className="flex justify-between text-muted-foreground">
            <span>Total odds</span>
            <span className="font-mono font-bold text-foreground">{totalOdds.toFixed(3)}</span>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Stake</span>
              <span className="text-muted-foreground">Price</span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-muted-foreground text-[8px]">€</span>
                <Input
                  type="number"
                  value={stake}
                  onChange={(e) => setStake(Number(e.target.value))}
                  className="h-7 pl-4 text-right font-mono text-[8px] bg-background border-border"
                  min={1}
                />
              </div>
              <div className="text-right text-[8px] w-12">
                <div className="text-muted-foreground">3.248</div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-between text-foreground font-bold pt-1.5 border-t border-border/30 text-[8px]">
            <span>Total odds</span>
            <span>0.578</span>
          </div>
          
          <div className="flex justify-between text-accent font-bold pt-1 text-[9px]">
            <span>Poss. return</span>
            <span>€{potentialReturn.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={handlePlaceBet}
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-8 text-[9px]"
        >
          {isSubmitting ? "PLACING..." : "PLACE ORDER"}
        </Button>
      </div>
    </div>
  );
}
