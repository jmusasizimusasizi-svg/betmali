import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { 
  matches, leagues, sports, bets,
  type Match, type League, type Sport, type Bet, type InsertUser 
} from "@shared/schema";

export interface IStorage {
  // Sports & Leagues
  getSports(): Promise<Sport[]>;
  getLeagues(): Promise<League[]>;
  
  // Matches
  getMatches(filters?: { isLive?: boolean, isHighlight?: boolean, leagueId?: number }): Promise<(Match & { league: League })[]>;
  getMatch(id: number): Promise<Match | undefined>;
  
  // Bets
  createBet(bet: any): Promise<Bet>;
  getBets(): Promise<(Bet & { match: Match })[]>;
}

export class DatabaseStorage implements IStorage {
  async getSports(): Promise<Sport[]> {
    return await db.select().from(sports);
  }

  async getLeagues(): Promise<League[]> {
    return await db.select().from(leagues);
  }

  async getMatches(filters?: { isLive?: boolean, isHighlight?: boolean, leagueId?: number }): Promise<(Match & { league: League })[]> {
    let query = db.select({
      match: matches,
      league: leagues,
    })
    .from(matches)
    .innerJoin(leagues, eq(matches.leagueId, leagues.id));

    if (filters?.isLive) {
      // Simple filter for demo
      // In real app, check status = 'live'
    }

    const results = await query;
    return results.map(r => ({ ...r.match, league: r.league }));
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async createBet(insertBet: any): Promise<Bet> {
    const [bet] = await db.insert(bets).values(insertBet).returning();
    return bet;
  }

  async getBets(): Promise<(Bet & { match: Match })[]> {
    const results = await db.select({
      bet: bets,
      match: matches,
    })
    .from(bets)
    .innerJoin(matches, eq(bets.matchId, matches.id))
    .orderBy(desc(bets.createdAt));
    
    return results.map(r => ({ ...r.bet, match: r.match }));
  }
}

export const storage = new DatabaseStorage();
