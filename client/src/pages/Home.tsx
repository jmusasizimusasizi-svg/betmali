import { Navigation } from "@/components/Navigation";
import { Betslip } from "@/components/Betslip";
import { useMatches } from "@/hooks/use-matches";
import { useBetslip } from "@/lib/store";
import { Match, League } from "@shared/schema";
import { Loader2, Menu, User, Bell, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { OddsButton } from "@/components/OddsButton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HighlightCard } from "@/components/HighlightCard";

export default function Home() {
  const [activeSport, setActiveSport] = useState<string>("football");
  const [activeLeague, setActiveLeague] = useState<string | null>(null);
  const [betslipTab, setBetslipTab] = useState<"betslip" | "recent" | "live">("betslip");
  const [leagueMatchLimits, setLeagueMatchLimits] = useState<Record<string, number>>({});
  const { data: matches, isLoading } = useMatches({ sport: activeSport, league: activeLeague });
  const { items } = useBetslip();

  const highlightMatches = matches?.filter(m => m.isHighlight) || [];
  
  // Group matches by league
  const groupedMatches = matches?.reduce((acc, match) => {
    const leagueName = match.league.name;
    if (!acc[leagueName]) acc[leagueName] = [];
    acc[leagueName].push(match);
    return acc;
  }, {} as Record<string, (Match & { league: League })[]>) || {};

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-12 border-b border-border bg-card px-4 flex items-center justify-between shrink-0 z-20 gap-3">
        {/* Left: Logo */}
        <div className="flex items-center gap-4 min-w-0">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Menu className="w-4 h-4" />
          </Button>
          <div className="font-display font-black text-lg italic tracking-tight">
            betmali
          </div>
          
          {/* Top Nav */}
          <nav className="flex items-center gap-4 ml-4">
            {['SPORTSBOOK', 'TRADE', 'MY ORDERS'].map((item, i) => (
              <button
                key={item}
                className={`text-[10px] font-bold tracking-wide transition-colors ${
                  i === 0 ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>

        {/* Right: Search, Balance, Buttons */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Search */}
          <div className="relative w-40 hidden sm:block">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <input 
              placeholder="Search..." 
              className="w-full h-8 pl-7 pr-2 bg-secondary/30 border border-border rounded text-[10px] focus:outline-none focus:bg-secondary"
            />
          </div>

          {/* Bell */}
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Bell className="w-4 h-4" />
          </Button>

          {/* Balance */}
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-secondary/20 text-[9px]">
            <span className="text-muted-foreground font-bold">€1999.98</span>
            <button className="text-accent font-bold hover:text-accent/80 text-[9px]">
              DEPOSIT
            </button>
          </div>

          {/* User */}
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border border-border cursor-pointer flex-shrink-0">
            <User className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      </header>

      {/* Main Layout - 3 Column */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Navigation */}
        <aside className="w-48 shrink-0 border-r border-border bg-card overflow-hidden text-[11px]">
          <Navigation 
            activeSport={activeSport} 
            setActiveSport={setActiveSport} 
            activeLeague={activeLeague} 
            setActiveLeague={setActiveLeague} 
          />
        </aside>

        {/* Center Content */}
        <main className="flex-1 overflow-auto bg-background relative">
          <div className="p-4 max-w-6xl space-y-4">
            {/* Sport Section Header */}
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <span className="text-2xl">⚽</span> Football
              </h1>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {/* Highlights Section */}
                {highlightMatches.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <h2 className="text-sm font-bold">Highlights</h2>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
                      {highlightMatches.map(match => (
                        <HighlightCard key={match.id} match={match} />
                      ))}
                    </div>
                  </section>
                )}

                {/* Favorites/Matches Section */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="text-sm font-bold">Favourites</h2>
                    <div className="flex items-center gap-1 text-[9px] overflow-x-auto">
                      <button className="px-2 py-0.5 rounded bg-primary/10 text-primary font-bold whitespace-nowrap">All</button>
                      <button className="px-2 py-0.5 rounded text-muted-foreground font-bold hover:bg-secondary/30 whitespace-nowrap">Live</button>
                      <button className="px-2 py-0.5 rounded text-muted-foreground font-bold hover:bg-secondary/30 whitespace-nowrap">8</button>
                      <button className="px-2 py-0.5 rounded text-muted-foreground font-bold hover:bg-secondary/30 whitespace-nowrap">Today 32</button>
                      <button className="px-2 py-0.5 rounded text-muted-foreground font-bold hover:bg-secondary/30 whitespace-nowrap">Tomorrow 24</button>
                      <span className="text-muted-foreground text-[9px] ml-auto whitespace-nowrap">Popular markets</span>
                    </div>
                  </div>

                  {/* Matches Table */}
                  {Object.entries(groupedMatches).map(([leagueName, leagueMatches]) => (
                    <div key={leagueName} className="bg-card rounded-lg border border-border/50 overflow-hidden text-[10px]">
                      {/* League Header */}
                      <div className="px-3 py-2 bg-secondary/30 border-b border-border/50">
                        <h3 className="font-bold text-xs flex items-center gap-2">
                          <span className="text-sm">{leagueMatches[0].league.flag || "⚽"}</span>
                          {leagueName}
                        </h3>
                      </div>

                      {/* Table Headers */}
                      <div className="grid grid-cols-[1.8fr,repeat(3,60px),12px,repeat(2,60px),12px,repeat(2,60px)] gap-0 px-3 py-1.5 bg-secondary/10 text-[9px] text-muted-foreground font-bold uppercase border-b border-border/30">
                        <div>Match</div>
                        <div className="text-center">1</div>
                        <div className="text-center">X</div>
                        <div className="text-center">2</div>
                        <div></div>
                        <div className="text-center">A/1</div>
                        <div className="text-center">A/2</div>
                        <div></div>
                        <div className="text-center">O</div>
                        <div className="text-center">U</div>
                      </div>

                      {/* Match Rows */}
                      <div className="divide-y divide-border/30">
                        {leagueMatches.slice(0, leagueMatchLimits[leagueName] || 8).map(match => (
                          <div key={match.id} className="grid grid-cols-[1.8fr,repeat(3,60px),12px,repeat(2,60px),12px,repeat(2,60px)] gap-0 px-3 py-2 hover:bg-secondary/5 transition-colors items-center text-[10px]">
                            
                            {/* Match Info */}
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <div className="flex items-center gap-1.5 text-muted-foreground text-[9px]">
                                {match.status === 'live' ? (
                                  <>
                                    <span className="text-accent font-bold animate-pulse text-[9px]">{match.currentMinute}</span>
                                    <span className="font-mono font-bold bg-secondary/50 px-1.5 py-0 rounded text-[9px]">
                                      {match.homeScore}-{match.awayScore}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-[9px]">{new Date(match.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                )}
                              </div>
                              <div className="flex flex-col gap-0">
                                <span className="font-medium truncate text-foreground text-[10px]">{match.homeTeam}</span>
                                <span className="font-medium truncate text-foreground text-[10px]">{match.awayTeam}</span>
                              </div>
                            </div>

                            {/* 1X2 Odds */}
                            <OddsButton match={match} selection="1" odds={match.odds1} />
                            <OddsButton match={match} selection="X" odds={match.oddsX} />
                            <OddsButton match={match} selection="2" odds={match.odds2} />
                            
                            <div className="border-r border-border/30 h-6 mx-auto opacity-30"></div>

                            {/* Handicap */}
                            <OddsButton match={match} selection="H1" odds={match.oddsHandicap1} />
                            <OddsButton match={match} selection="H2" odds={match.oddsHandicap2} />

                            <div className="border-r border-border/30 h-6 mx-auto opacity-30"></div>

                            {/* Over/Under */}
                            <OddsButton match={match} selection="Over" odds={match.oddsOver} />
                            <OddsButton match={match} selection="Under" odds={match.oddsUnder} />
                          </div>
                        ))}
                      </div>

                      {/* Show More */}
                      {(leagueMatchLimits[leagueName] || 8) < leagueMatches.length && (
                        <div className="px-3 py-2 bg-secondary/10 border-t border-border/30 text-center">
                          <button 
                            onClick={() => setLeagueMatchLimits(prev => ({ ...prev, [leagueName]: (prev[leagueName] || 8) + 8 }))}
                            className="text-[9px] font-bold text-muted-foreground hover:text-primary transition-colors"
                          >
                            SHOW MORE +{Math.min(8, leagueMatches.length - (leagueMatchLimits[leagueName] || 8))}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
              </>
            )}
          </div>
        </main>

        {/* Right Sidebar - Betslip */}
        <aside className="w-72 shrink-0 border-l border-border bg-card flex flex-col overflow-hidden text-[10px]">
          {/* Betslip Tabs - Simple buttons */}
          <div className="w-full grid grid-cols-3 rounded-none bg-secondary/30 p-0 h-auto border-b border-border/50">
            {(['betslip', 'recent', 'live'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setBetslipTab(tab)}
                className={`rounded-none py-2 text-[9px] font-bold transition-colors ${
                  betslipTab === tab ? 'bg-background text-foreground' : 'bg-secondary/30 text-muted-foreground'
                }`}
              >
                {tab === 'betslip' ? 'Betslip' : tab === 'recent' ? 'Recent' : 'Live'}
              </button>
            ))}
          </div>
          
          {betslipTab === 'betslip' && <Betslip />}
          {betslipTab === 'recent' && (
            <div className="flex items-center justify-center h-full text-muted-foreground text-[9px]">
              No recent bets
            </div>
          )}
          {betslipTab === 'live' && (
            <div className="flex items-center justify-center h-full text-muted-foreground text-[9px]">
              No live bets
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
