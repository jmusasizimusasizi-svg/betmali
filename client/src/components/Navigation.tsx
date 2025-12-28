import { Search, Trophy, Globe, Flame } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useSports, useLeagues } from "@/hooks/use-sports-leagues";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function Navigation({ activeSport, setActiveSport }: { activeSport: string | null, setActiveSport: (s: string) => void }) {
  const { data: leagues } = useLeagues();
  const { data: sports } = useSports();
  const [search, setSearch] = useState("");

  const popularLeagues = leagues?.filter(l => l.isPopular) || [];
  
  const leaguesByCountry = leagues?.reduce((acc, league) => {
    if (!acc[league.country]) acc[league.country] = [];
    acc[league.country].push(league);
    return acc;
  }, {} as Record<string, typeof leagues>) || {};

  return (
    <div className="flex flex-col h-full bg-card text-[10px]">
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <Input 
              placeholder="Search..." 
              className="pl-7 h-8 bg-secondary/30 border-transparent focus:border-primary/50 text-[9px]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Popular Leagues */}
          <div className="space-y-2">
            <h3 className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-2.5 h-2.5 text-orange-500" /> 
              Popular Leagues
              <span className="text-[8px] ml-auto">9</span>
            </h3>
            <div className="space-y-0.5">
              {popularLeagues.map(league => (
                <button
                  key={league.id}
                  className="w-full flex items-center gap-2 px-1.5 py-1.5 rounded hover:bg-secondary/30 text-[9px] text-foreground/80 hover:text-foreground transition-colors group"
                >
                  <span className="text-base leading-none">{league.flag || "⚽"}</span>
                  <span className="flex-1 text-left truncate">{league.name}</span>
                  <span className="text-[8px] text-muted-foreground group-hover:text-primary transition-colors">
                    {Math.floor(Math.random() * 20) + 1}
                  </span>
                </button>
              ))}
            </div>
            <button className="text-[8px] font-bold text-muted-foreground hover:text-primary transition-colors">
              SHOW MORE +5
            </button>
          </div>

          {/* Football Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider">
                Football
              </h3>
              <span className="text-[8px] text-muted-foreground font-bold">36</span>
            </div>
            
            <div className="space-y-1">
              <div className="space-y-0.5">
                <h4 className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                  <span>Top Leagues</span>
                  <span className="text-[8px]">ALL</span>
                </h4>
                <div className="space-y-0.5">
                  {popularLeagues.slice(0, 5).map(league => (
                    <button
                      key={league.id}
                      className="w-full text-left px-1.5 py-1 text-[9px] text-foreground/80 hover:text-foreground hover:bg-secondary/30 rounded transition-colors truncate"
                    >
                      {league.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* By Country */}
          <div className="space-y-2">
            <h3 className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between gap-1">
              <span className="flex items-center gap-1">
                <Globe className="w-2.5 h-2.5 text-primary" />
                By Country
              </span>
              <span className="text-[8px]">ALL</span>
            </h3>
            
            <Accordion type="single" collapsible className="w-full space-y-0">
              {Object.entries(leaguesByCountry).sort().slice(0, 5).map(([country, countryLeagues]) => (
                <AccordionItem key={country} value={country} className="border-b border-border/30">
                  <AccordionTrigger className="py-1.5 px-1.5 hover:bg-secondary/30 rounded text-[9px] font-normal hover:no-underline text-foreground/80 hover:text-foreground">
                    <span className="flex items-center gap-1.5 w-full">
                      <span className="text-muted-foreground w-3 text-center text-[8px]">🏳️</span> 
                      <span className="flex-1 text-left">{country}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-0 pt-0.5 px-1.5 space-y-0.5">
                    {countryLeagues.map(league => (
                      <button
                        key={league.id}
                        className="w-full text-left pl-5 py-0.5 text-[8px] text-muted-foreground hover:text-primary transition-colors truncate"
                      >
                        {league.name}
                      </button>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
