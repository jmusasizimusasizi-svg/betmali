import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { sports, leagues, matches } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Sports
  app.get(api.sports.list.path, async (_req, res) => {
    const data = await storage.getSports();
    res.json(data);
  });

  // Leagues
  app.get(api.leagues.list.path, async (_req, res) => {
    const data = await storage.getLeagues();
    res.json(data);
  });

  // Matches
  app.get(api.matches.list.path, async (req, res) => {
    const isLive = req.query.isLive === 'true';
    const isHighlight = req.query.isHighlight === 'true';
    const data = await storage.getMatches({ isLive, isHighlight });
    res.json(data);
  });

  app.get(api.matches.get.path, async (req, res) => {
    const match = await storage.getMatch(Number(req.params.id));
    if (!match) return res.status(404).json({ message: "Match not found" });
    res.json(match);
  });

  // Bets
  app.post(api.bets.create.path, async (req, res) => {
    try {
      const input = api.bets.create.input.parse(req.body);
      const bet = await storage.createBet(input);
      res.status(201).json(bet);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.bets.list.path, async (_req, res) => {
    const bets = await storage.getBets();
    res.json(bets);
  });

  await seedData();

  return httpServer;
}

async function seedData() {
  const existingSports = await storage.getSports();
  if (existingSports.length > 0) return;

  // Insert Sports
  const [football] = await db.insert(sports).values({ name: "Football", slug: "football" }).returning();
  const [basketball] = await db.insert(sports).values({ name: "Basketball", slug: "basketball" }).returning();

  // Insert Leagues
  const [ucl] = await db.insert(leagues).values({ 
    sportId: football.id, name: "UEFA Champions League", country: "Europe", isPopular: true, flag: "🇪🇺" 
  }).returning();
  
  const [pl] = await db.insert(leagues).values({ 
    sportId: football.id, name: "Premier League", country: "England", isPopular: true, flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" 
  }).returning();

  const [laliga] = await db.insert(leagues).values({ 
    sportId: football.id, name: "La Liga", country: "Spain", isPopular: true, flag: "🇪🇸" 
  }).returning();

  // Insert Matches (Highlights & Live)
  
  // Highlight: Barcelona vs PSG
  await db.insert(matches).values({
    leagueId: ucl.id,
    homeTeam: "FC Barcelona",
    awayTeam: "Paris St. Germain",
    startTime: new Date(Date.now() + 3600000), // 1 hour from now
    status: "upcoming",
    odds1: "2.315", oddsX: "2.114", odds2: "1.354",
    isHighlight: true
  });

  // Highlight: Shakhtar vs Dynamo
  await db.insert(matches).values({
    leagueId: ucl.id,
    homeTeam: "Shakhtar Donetsk",
    awayTeam: "Dynamo Kyiv",
    startTime: new Date(Date.now() + 7200000),
    status: "upcoming",
    odds1: "2.315", oddsX: "2.114", odds2: "1.354",
    isHighlight: true
  });

  // Live Match 1: Porto vs Benfica
  await db.insert(matches).values({
    leagueId: ucl.id,
    homeTeam: "FC Porto",
    awayTeam: "S.L. Benfica",
    startTime: new Date(Date.now() - 5400000), // 90 mins ago
    status: "live",
    currentMinute: "90'+15'",
    homeScore: 0,
    awayScore: 1,
    odds1: "8.067", oddsX: "4.851", odds2: "1.150",
    handicapValue: "-1.5", oddsHandicap1: "2.315", oddsHandicap2: "1.864",
    totalValue: "-1.5", oddsOver: "4.526", oddsUnder: "5.250"
  });

  // Live Match 2: Milan vs Ajax
  await db.insert(matches).values({
    leagueId: ucl.id,
    homeTeam: "AC Milan",
    awayTeam: "Ajax",
    startTime: new Date(Date.now() - 1980000), // 33 mins ago
    status: "live",
    currentMinute: "33'",
    homeScore: 1,
    awayScore: 1,
    odds1: "2.315", oddsX: "4.851", odds2: "4.001",
    handicapValue: "-1.5", oddsHandicap1: "2.315", oddsHandicap2: "3.219",
    totalValue: "-1.5", oddsOver: "4.851", oddsUnder: "4.851"
  });

  // Live Match 3: PSG vs Barcelona
  await db.insert(matches).values({
    leagueId: ucl.id,
    homeTeam: "Paris Saint-Germain",
    awayTeam: "FC Barcelona",
    startTime: new Date(Date.now() - 2100000), // 35 mins ago
    status: "live",
    currentMinute: "35'",
    homeScore: 6,
    awayScore: 1,
    odds1: "3.348", oddsX: "7.098", odds2: "4.091",
    handicapValue: "-1.5", oddsHandicap1: "1.094", oddsHandicap2: "7.169",
    totalValue: "-1.5", oddsOver: "14.187", oddsUnder: "2.241"
  });
}
