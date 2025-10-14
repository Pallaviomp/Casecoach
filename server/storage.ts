import { 
  type Case, type InsertCase, cases,
  type CaseSession, type InsertCaseSession, caseSessions,
  type UserProgress, type InsertUserProgress, userProgress,
  type User, type UpsertUser, users,
  type Bookmark, type InsertBookmark, bookmarks,
  type SessionNote, type InsertSessionNote, sessionNotes,
  type Achievement, type InsertAchievement, achievements
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users (Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Cases
  getAllCases(): Promise<Case[]>;
  getCaseById(id: string): Promise<Case | undefined>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCase(id: string, updates: Partial<InsertCase>): Promise<Case | undefined>;
  deleteCase(id: string): Promise<void>;
  seedCases(): Promise<void>;
  
  // Sessions
  createSession(session: InsertCaseSession): Promise<CaseSession>;
  getSessionById(id: string): Promise<CaseSession | undefined>;
  getSessionsByUserId(userId: string): Promise<CaseSession[]>;
  updateSession(id: string, updates: Partial<CaseSession>): Promise<CaseSession | undefined>;
  
  // Progress
  getProgress(userId: string): Promise<UserProgress | undefined>;
  createProgress(insertProgress: InsertUserProgress): Promise<UserProgress>;
  updateProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;
  
  // Bookmarks
  getBookmarksByUserId(userId: string): Promise<Bookmark[]>;
  createBookmark(insertBookmark: InsertBookmark): Promise<Bookmark>;
  deleteBookmark(userId: string, caseId: string): Promise<void>;
  checkBookmark(userId: string, caseId: string): Promise<boolean>;
  
  // Notes
  getNotesBySessionId(sessionId: string): Promise<SessionNote[]>;
  createNote(insertNote: InsertSessionNote): Promise<SessionNote>;
  updateNote(id: string, content: string): Promise<SessionNote | undefined>;
  deleteNote(id: string): Promise<void>;
  
  // Achievements
  getAchievementsByUserId(userId: string): Promise<Achievement[]>;
  createAchievement(insertAchievement: InsertAchievement): Promise<Achievement>;
  checkAchievement(userId: string, achievementType: string): Promise<boolean>;
  
  // Leaderboard
  getLeaderboard(limit?: number): Promise<Array<{ user: User; progress: UserProgress }>>;
}

export class DatabaseStorage implements IStorage {
  // Users (Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Cases
  async getAllCases(): Promise<Case[]> {
    return await db.select().from(cases);
  }

  async getCaseById(id: string): Promise<Case | undefined> {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    return caseData || undefined;
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    const [newCase] = await db.insert(cases).values(caseData).returning();
    return newCase;
  }

  async updateCase(id: string, updates: Partial<InsertCase>): Promise<Case | undefined> {
    const [updatedCase] = await db
      .update(cases)
      .set(updates)
      .where(eq(cases.id, id))
      .returning();
    return updatedCase || undefined;
  }

  async deleteCase(id: string): Promise<void> {
    await db.delete(cases).where(eq(cases.id, id));
  }

  async seedCases(): Promise<void> {
    // Check if cases already exist
    const existingCases = await this.getAllCases();
    if (existingCases.length > 0) {
      return; // Already seeded
    }

    const casesData: InsertCase[] = [
      // Finance Cases (10)
      {
        title: "Tech Startup Valuation Challenge",
        department: "Finance",
        industry: "Technology",
        difficulty: "Hard",
        description: "Determine the fair market value of a Series B fintech startup with complex revenue streams and high growth potential.",
        context: "A fintech startup has approached your firm for a Series B valuation. They have $12M ARR with 180% YoY growth, but are unprofitable with -$8M EBITDA. They're seeking $50M at a $200M pre-money valuation. The company has strong IP, a growing customer base of 500 enterprise clients, and operates in a market expected to grow 25% annually.",
        objectives: ["Determine appropriate valuation methodology", "Assess growth sustainability", "Identify key value drivers and risks"],
        keyQuestions: ["What valuation multiples are appropriate for this stage?", "How do we account for growth vs. profitability trade-offs?", "What comparable companies should we consider?"],
        estimatedTime: 45,
        thumbnailCategory: "finance",
      },
      {
        title: "M&A Synergy Analysis",
        department: "Finance",
        industry: "Manufacturing",
        difficulty: "Medium",
        description: "Evaluate merger synergies and integration risks for a proposed $2B manufacturing acquisition.",
        context: "A leading manufacturer is considering acquiring a competitor for $2B. The target has $800M revenue and $120M EBITDA. Projected synergies include $50M cost savings from redundant facilities and $30M revenue synergies from cross-selling. However, there are integration risks including different IT systems and cultural differences.",
        objectives: ["Quantify and validate synergy projections", "Assess integration risks", "Recommend deal terms"],
        keyQuestions: ["Are the synergy estimates realistic?", "What is the payback period?", "What integration challenges should we plan for?"],
        estimatedTime: 40,
        thumbnailCategory: "finance",
      },
      {
        title: "Private Equity Portfolio Optimization",
        department: "Finance",
        industry: "Private Equity",
        difficulty: "Hard",
        description: "Optimize a PE firm's portfolio allocation strategy across multiple sectors during economic uncertainty.",
        context: "A $5B PE firm needs to rebalance its portfolio amid rising interest rates and economic headwinds. Current allocation: 40% Tech, 30% Healthcare, 20% Consumer, 10% Industrial. They have $800M dry powder and must decide whether to deploy in current market conditions or wait, while also considering which portfolio companies might need additional support.",
        objectives: ["Assess portfolio risk exposure", "Recommend allocation strategy", "Identify value creation opportunities"],
        keyQuestions: ["How should the firm adjust its sector allocation?", "Which portfolio companies are most at risk?", "Should they deploy capital now or preserve dry powder?"],
        estimatedTime: 50,
        thumbnailCategory: "finance",
      },
      {
        title: "Corporate Bond Issuance Strategy",
        department: "Finance",
        industry: "Corporate Finance",
        difficulty: "Easy",
        description: "Design an optimal bond issuance strategy for a BBB-rated corporation seeking to raise $500M.",
        context: "A BBB-rated industrial company needs to raise $500M to fund a major plant expansion. Current market conditions: 10-year treasuries at 4.2%, BBB spreads at 180bps. The CFO is debating between a single $500M 10-year issue vs. splitting into $250M 5-year and $250M 10-year tranches. The company has stable cash flows but moderate leverage.",
        objectives: ["Determine optimal maturity structure", "Assess market timing considerations", "Evaluate all-in financing costs"],
        keyQuestions: ["What maturity profile minimizes refinancing risk?", "How do current market conditions affect the decision?", "What covenants should be negotiated?"],
        estimatedTime: 30,
        thumbnailCategory: "finance",
      },
      {
        title: "Capital Structure Optimization",
        department: "Finance",
        industry: "Retail",
        difficulty: "Medium",
        description: "Restructure a retailer's capital stack to improve ROIC while maintaining financial flexibility.",
        context: "A regional retailer with $2B revenue has a conservative capital structure: 20% debt, 80% equity. WACC is 9.5%, but management believes they're underleveraged. They're considering increasing debt to 40% to buy back shares and improve returns. However, retail is cyclical and the company wants to maintain investment-grade rating.",
        objectives: ["Optimize debt-to-equity ratio", "Assess impact on credit rating", "Evaluate shareholder value creation"],
        keyQuestions: ["What is the optimal capital structure?", "How will increased leverage affect credit metrics?", "What are the risks of higher financial leverage in retail?"],
        estimatedTime: 35,
        thumbnailCategory: "finance",
      },
      {
        title: "Working Capital Management Crisis",
        department: "Finance",
        industry: "Distribution",
        difficulty: "Easy",
        description: "Resolve a cash flow crisis caused by poor working capital management at a distribution company.",
        context: "A distribution company is facing a cash crunch despite being profitable. Days Sales Outstanding (DSO) has increased from 45 to 75 days, while Days Payable Outstanding (DPO) decreased from 60 to 45 days due to supplier pressure. Inventory turns have slowed from 8x to 6x. The company needs to free up $20M in cash within 90 days.",
        objectives: ["Identify root causes of cash flow issues", "Develop working capital improvement plan", "Quantify cash release opportunities"],
        keyQuestions: ["Which levers will generate cash fastest?", "How can we improve collection processes?", "What inventory optimization opportunities exist?"],
        estimatedTime: 30,
        thumbnailCategory: "finance",
      },
      {
        title: "Dividend Policy Design",
        department: "Finance",
        industry: "Utilities",
        difficulty: "Medium",
        description: "Design a sustainable dividend policy for a regulated utility balancing shareholder returns and growth investment.",
        context: "A regulated electric utility generates $500M annual free cash flow and currently pays a 60% payout ratio ($300M dividends). They need $250M annually for grid modernization over the next 5 years. Shareholders expect 5% annual dividend growth. The company is considering adjusting its payout ratio or issuing new equity.",
        objectives: ["Design sustainable dividend policy", "Balance growth capex and shareholder returns", "Assess financing alternatives"],
        keyQuestions: ["What payout ratio is sustainable long-term?", "Should they cut dividend growth or issue equity?", "How will the market react to policy changes?"],
        estimatedTime: 35,
        thumbnailCategory: "finance",
      },
      {
        title: "FX Hedging Strategy",
        department: "Finance",
        industry: "Manufacturing",
        difficulty: "Hard",
        description: "Develop a foreign exchange hedging strategy for a manufacturer with significant international exposure.",
        context: "A US manufacturer generates 60% of revenue in EUR and GBP but has USD cost base. Annual foreign currency exposure: €400M and £200M. The CFO is concerned about FX volatility impacting margins. Current hedging: 30% of exposure using forwards. They're debating whether to increase hedge ratio, use options, or accept FX risk.",
        objectives: ["Assess FX risk exposure and impact", "Design optimal hedging strategy", "Evaluate hedging instruments and costs"],
        keyQuestions: ["What hedge ratio optimizes risk/return?", "Should they use forwards, options, or both?", "How does hedging affect financial reporting?"],
        estimatedTime: 45,
        thumbnailCategory: "finance",
      },
      {
        title: "IPO Readiness Assessment",
        department: "Finance",
        industry: "Technology",
        difficulty: "Medium",
        description: "Evaluate a high-growth SaaS company's readiness for IPO and recommend preparation roadmap.",
        context: "A SaaS company with $200M ARR (100% YoY growth) is considering IPO in 18 months. They're profitable on an adjusted EBITDA basis but still burning cash. Current challenges: weak financial controls, limited investor relations experience, and questions about Rule of 40 sustainability. They need to decide timing and preparation priorities.",
        objectives: ["Assess IPO readiness across all dimensions", "Identify critical gaps and remediation steps", "Recommend optimal timing and preparation roadmap"],
        keyQuestions: ["Are they ready for public market scrutiny?", "What are the highest priority remediation items?", "Should they wait another year or accelerate?"],
        estimatedTime: 40,
        thumbnailCategory: "finance",
      },
      {
        title: "Distressed Debt Restructuring",
        department: "Finance",
        industry: "Retail",
        difficulty: "Hard",
        description: "Design a financial restructuring plan for a distressed retailer facing covenant violations and liquidity crisis.",
        context: "A regional retail chain is violating debt covenants with $500M in bonds and $200M revolver drawn. EBITDA has fallen 40% due to e-commerce competition. They have $50M cash and $150M of payments due in 6 months. Options: covenant amendment, debt-for-equity swap, Chapter 11, or asset sales. Stakeholders: bondholders, banks, landlords, and equity.",
        objectives: ["Assess financial situation and runway", "Develop comprehensive restructuring alternatives", "Recommend stakeholder negotiation strategy"],
        keyQuestions: ["Can they survive outside bankruptcy?", "What concessions are needed from creditors?", "How do we preserve value for stakeholders?"],
        estimatedTime: 50,
        thumbnailCategory: "finance",
      },
      
      // Marketing Cases (10)
      {
        title: "D2C Brand Launch Strategy",
        department: "Marketing",
        industry: "Consumer Goods",
        difficulty: "Medium",
        description: "Launch a direct-to-consumer premium skincare brand in a saturated market with limited budget.",
        context: "A new premium skincare startup has $2M marketing budget for year one. The market is dominated by established brands and influencer-backed competitors. Target: affluent millennials (25-40) willing to pay premium for clean ingredients. Distribution: D2C website and selective retail. Product line: 8 SKUs priced $40-$120. CAC needs to be under $50 to be profitable.",
        objectives: ["Develop go-to-market strategy", "Define positioning and messaging", "Allocate marketing budget across channels"],
        keyQuestions: ["How do we differentiate from established brands?", "What channels will drive awareness and conversion?", "How do we build brand credibility quickly?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      {
        title: "Brand Repositioning Challenge",
        department: "Marketing",
        industry: "Automotive",
        difficulty: "Hard",
        description: "Reposition a legacy automotive brand to appeal to younger, eco-conscious consumers.",
        context: "A 50-year-old automotive brand is losing market share (down from 8% to 4% in 5 years). Current perception: reliable but outdated, appealing to 55+ consumers. They've invested heavily in electric vehicles but brand image hasn't evolved. New target: 30-45 year old professionals who value sustainability and technology. Competitors have modernized faster.",
        objectives: ["Develop brand repositioning strategy", "Define new brand identity and messaging", "Create transition plan to avoid alienating current customers"],
        keyQuestions: ["How do we modernize without losing existing customers?", "What brand elements should we preserve vs. transform?", "How long will repositioning take to impact perception?"],
        estimatedTime: 45,
        thumbnailCategory: "marketing",
      },
      {
        title: "Product Launch ROI Analysis",
        department: "Marketing",
        industry: "Technology",
        difficulty: "Easy",
        description: "Evaluate marketing ROI for a new productivity software launch and optimize channel mix.",
        context: "A B2B software company is launching a new collaboration tool. Year 1 marketing budget: $5M. Current plan: 40% paid search, 30% content marketing, 20% events, 10% PR. Average deal size: $10K, target: 500 customers year one. Sales cycle: 90 days. Early results show content marketing driving highest-quality leads but events have best close rate.",
        objectives: ["Analyze marketing ROI by channel", "Optimize budget allocation", "Recommend adjustments to improve efficiency"],
        keyQuestions: ["Which channels drive best ROI?", "Should we reallocate budget mid-year?", "How do we improve conversion in underperforming channels?"],
        estimatedTime: 30,
        thumbnailCategory: "marketing",
      },
      {
        title: "Customer Segmentation Strategy",
        department: "Marketing",
        industry: "Financial Services",
        difficulty: "Medium",
        description: "Develop a customer segmentation model to improve targeting and personalization for a digital bank.",
        context: "A digital bank has 2M customers but struggles with one-size-fits-all marketing. Customer data shows diverse behaviors: 40% savers (high balances, low transactions), 30% transactors (low balances, high transactions), 20% borrowers, 10% inactive. They want to implement personalized campaigns but need a segmentation framework that balances complexity with actionability.",
        objectives: ["Develop customer segmentation framework", "Define segment-specific value propositions", "Create personalized marketing strategies by segment"],
        keyQuestions: ["What segmentation variables matter most?", "How do we prioritize high-value segments?", "What personalization capabilities do we need?"],
        estimatedTime: 35,
        thumbnailCategory: "marketing",
      },
      {
        title: "Marketing Mix Modeling",
        department: "Marketing",
        industry: "Retail",
        difficulty: "Hard",
        description: "Build a marketing mix model to optimize a retailer's $50M omnichannel marketing spend.",
        context: "A national retailer spends $50M annually on marketing across TV, digital, print, radio, and in-store. Sales are $2B annually with complex attribution: customers research online, see ads, then buy in-store. Recent analysis shows diminishing returns on TV but CEO values brand building. They need to optimize spend while maintaining brand presence.",
        objectives: ["Build marketing mix model to quantify channel impact", "Identify optimization opportunities", "Balance short-term sales and long-term brand building"],
        keyQuestions: ["What is the true ROI of each channel?", "How much brand advertising is optimal?", "What spend allocation maximizes revenue?"],
        estimatedTime: 50,
        thumbnailCategory: "marketing",
      },
      {
        title: "Influencer Marketing Strategy",
        department: "Marketing",
        industry: "Fashion",
        difficulty: "Easy",
        description: "Design an influencer marketing strategy for a sustainable fashion brand targeting Gen Z.",
        context: "A sustainable fashion startup has $500K for influencer marketing. Target: Gen Z (18-24) who value authenticity and sustainability. Options: macro-influencers (500K+ followers, $50K+ per post), micro-influencers (10K-100K, $1-5K), or nano-influencers (1K-10K, $100-500). Early tests show micro-influencers drive highest engagement but macro reach more people.",
        objectives: ["Develop influencer strategy and selection criteria", "Allocate budget across influencer tiers", "Define success metrics and measurement approach"],
        keyQuestions: ["What influencer mix optimizes reach and authenticity?", "How do we ensure brand alignment?", "What metrics indicate influencer campaign success?"],
        estimatedTime: 30,
        thumbnailCategory: "marketing",
      },
      {
        title: "Pricing Strategy Overhaul",
        department: "Marketing",
        industry: "SaaS",
        difficulty: "Medium",
        description: "Redesign pricing strategy for a B2B SaaS platform facing competitive pressure and customer churn.",
        context: "A project management SaaS has three tiers: Basic ($10/user), Pro ($25/user), Enterprise (custom). Churn is 8% monthly with customers citing price vs. value concerns. Competitors offer similar features at lower prices. Data shows 80% of customers use <50% of features. They're considering usage-based pricing, adding a free tier, or bundling features differently.",
        objectives: ["Analyze current pricing effectiveness", "Design new pricing model", "Assess impact on revenue and churn"],
        keyQuestions: ["What pricing model aligns price with value?", "Will a free tier cannibalize or expand the market?", "How do we transition existing customers?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      {
        title: "Content Marketing Transformation",
        department: "Marketing",
        industry: "B2B Services",
        difficulty: "Medium",
        description: "Transform a traditional B2B company's content strategy to drive inbound lead generation.",
        context: "A B2B consulting firm relies on referrals and cold outreach for leads. They want to build an inbound engine through content. Current state: sporadic blog posts, no SEO strategy, minimal social presence. Budget: $500K annually for content team and tools. Industry research shows content marketing takes 6-12 months to show results.",
        objectives: ["Develop comprehensive content strategy", "Define content mix and distribution channels", "Build measurement framework and timeline expectations"],
        keyQuestions: ["What content types will resonate with our audience?", "How do we build authority in a crowded space?", "What metrics indicate we're on track?"],
        estimatedTime: 35,
        thumbnailCategory: "marketing",
      },
      {
        title: "Loyalty Program Design",
        department: "Marketing",
        industry: "Hospitality",
        difficulty: "Easy",
        description: "Design a customer loyalty program for a boutique hotel chain to increase repeat bookings.",
        context: "A 15-property boutique hotel chain wants to launch a loyalty program. Current repeat rate: 20%, target: 35%. Guests are affluent travelers who value experiences over points. Program budget: $2M annually. Options: points-based, tiered benefits, experiential rewards, or partnerships. Competitors offer standard point systems but guests want unique experiences.",
        objectives: ["Design loyalty program structure", "Define rewards and benefits", "Project impact on repeat bookings and ROI"],
        keyQuestions: ["What rewards will drive behavior change?", "How do we differentiate from hotel chain programs?", "What's the optimal balance of rewards cost vs. revenue impact?"],
        estimatedTime: 30,
        thumbnailCategory: "marketing",
      },
      {
        title: "Crisis Communication Response",
        department: "Marketing",
        industry: "Food & Beverage",
        difficulty: "Hard",
        description: "Manage a product recall crisis and restore brand trust for a food company.",
        context: "A food company faces a recall of its top-selling product (30% of revenue) due to contamination concerns. Social media backlash is severe. News coverage is negative. Retailers are removing products. The crisis hit 48 hours ago. They've issued a recall but brand perception has plummeted. They need to rebuild trust while dealing with operational and legal challenges.",
        objectives: ["Develop crisis communication strategy", "Create rebuild trust roadmap", "Balance stakeholder interests (customers, retailers, regulators)"],
        keyQuestions: ["How do we take responsibility while managing liability?", "What immediate actions rebuild credibility?", "How long until we can relaunch the product?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      
      // Operations Cases (10)
      {
        title: "Supply Chain Resilience Strategy",
        department: "Operations",
        industry: "Electronics",
        difficulty: "Hard",
        description: "Redesign a global supply chain to improve resilience after repeated disruptions.",
        context: "An electronics manufacturer has faced three major supply chain disruptions in two years: chip shortage, shipping delays, and factory shutdowns. Single-source suppliers for critical components. 90% production in Asia with 6-week lead times. Customers demand shorter delivery times. They're considering nearshoring, dual sourcing, or building inventory, each with different cost implications.",
        objectives: ["Assess supply chain vulnerabilities", "Design resilient supply chain strategy", "Balance cost and risk mitigation"],
        keyQuestions: ["What level of redundancy is optimal?", "Should we nearshore or diversify Asian suppliers?", "How much safety stock is cost-effective?"],
        estimatedTime: 50,
        thumbnailCategory: "operations",
      },
      {
        title: "Manufacturing Footprint Optimization",
        department: "Operations",
        industry: "Automotive",
        difficulty: "Medium",
        description: "Optimize a global manufacturing network to reduce costs while maintaining service levels.",
        context: "An auto parts manufacturer has 12 plants across 3 continents with 60% average utilization. Annual production costs: $500M. Options: consolidate plants, shift production to lower-cost regions, or automate to reduce labor costs. Each plant serves specific regional customers. Closing plants risks service disruption and has political implications.",
        objectives: ["Analyze manufacturing footprint efficiency", "Develop optimization scenarios", "Recommend footprint strategy balancing cost and risk"],
        keyQuestions: ["Which plants should we consolidate or close?", "What's the ROI of relocation vs. automation?", "How do we manage workforce and political risks?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      {
        title: "Warehouse Automation Investment",
        department: "Operations",
        industry: "E-commerce",
        difficulty: "Easy",
        description: "Evaluate ROI of warehouse automation for a growing e-commerce fulfillment operation.",
        context: "An e-commerce company operates 5 warehouses processing 50K orders daily. Labor costs are rising (15% annually) and peak season hiring is challenging. They're considering $25M investment in automation (robots, conveyors, AI sorting) that would reduce labor by 40% and increase throughput 50%. Payback period: 4 years. Risk: technology obsolescence and implementation disruption.",
        objectives: ["Evaluate automation ROI", "Assess implementation risks", "Recommend investment decision and phasing"],
        keyQuestions: ["Does ROI justify investment risk?", "Should we automate all facilities or pilot first?", "What's the impact on workforce and service during transition?"],
        estimatedTime: 35,
        thumbnailCategory: "operations",
      },
      {
        title: "Quality Management Crisis",
        department: "Operations",
        industry: "Pharmaceutical",
        difficulty: "Hard",
        description: "Resolve a quality crisis causing production delays and regulatory scrutiny.",
        context: "A pharmaceutical manufacturer has increasing quality issues: defect rate rose from 2% to 8% over 6 months, causing production delays and regulatory warning letters. Root causes unclear: aging equipment, process drift, or training gaps. FDA audit in 60 days. They must fix quality issues while maintaining production to avoid drug shortages.",
        objectives: ["Identify root causes of quality issues", "Develop comprehensive remediation plan", "Prepare for regulatory audit"],
        keyQuestions: ["What's causing the quality decline?", "How do we fix issues without stopping production?", "What must be done before the FDA audit?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      {
        title: "Lean Manufacturing Implementation",
        department: "Operations",
        industry: "Industrial",
        difficulty: "Medium",
        description: "Implement lean manufacturing principles to reduce waste and improve efficiency.",
        context: "A machinery manufacturer has high production costs and long cycle times. Current state: high WIP inventory, frequent changeovers, quality issues, and equipment downtime. Management wants to implement lean manufacturing to reduce costs 20% and improve on-time delivery from 75% to 95%. Workforce is skeptical of change. Union concerns about headcount reduction.",
        objectives: ["Design lean transformation roadmap", "Identify waste reduction opportunities", "Develop change management approach"],
        keyQuestions: ["Where are the biggest waste reduction opportunities?", "How do we engage workforce in lean transformation?", "What results can we achieve in first year?"],
        estimatedTime: 40,
        thumbnailCategory: "operations",
      },
      {
        title: "Capacity Planning Strategy",
        department: "Operations",
        industry: "Chemical",
        difficulty: "Easy",
        description: "Develop a capacity planning strategy for a chemical plant facing demand growth.",
        context: "A specialty chemical plant operates at 85% capacity with demand growing 10% annually. Options: expand current plant ($50M, 18 months), build new plant ($120M, 36 months), or outsource overflow production (higher variable cost). Current plant is at optimal location but expansion space is limited. Demand forecast has ±20% uncertainty.",
        objectives: ["Forecast capacity needs", "Evaluate expansion options", "Recommend capacity strategy"],
        keyQuestions: ["What capacity do we need in 3-5 years?", "Is expansion or new plant better long-term?", "How do we manage demand uncertainty?"],
        estimatedTime: 30,
        thumbnailCategory: "operations",
      },
      {
        title: "Procurement Transformation",
        department: "Operations",
        industry: "Healthcare",
        difficulty: "Medium",
        description: "Transform procurement operations to reduce costs and improve supplier performance.",
        context: "A hospital system spends $800M annually on supplies with fragmented procurement across 15 hospitals. Limited spend visibility, inconsistent supplier terms, and no category management. Opportunity: 15-20% cost reduction through standardization, volume discounts, and better contracts. Challenge: physician preference items, clinical stakeholder buy-in, and system implementation.",
        objectives: ["Design procurement transformation program", "Quantify savings opportunities", "Develop stakeholder engagement strategy"],
        keyQuestions: ["Where are the biggest savings opportunities?", "How do we balance cost reduction and clinical needs?", "What procurement capabilities must we build?"],
        estimatedTime: 40,
        thumbnailCategory: "operations",
      },
      {
        title: "Production Scheduling Optimization",
        department: "Operations",
        industry: "Food & Beverage",
        difficulty: "Easy",
        description: "Optimize production scheduling to reduce changeovers and improve asset utilization.",
        context: "A beverage manufacturer produces 200 SKUs on 8 production lines. Frequent changeovers (30 per week) reduce utilization to 65%. Each changeover costs $5K in downtime and waste. Current scheduling is reactive based on orders. Demand is somewhat predictable but retailers want shorter lead times. Options: longer production runs, advanced scheduling software, or line specialization.",
        objectives: ["Analyze current scheduling inefficiencies", "Design optimized scheduling approach", "Quantify efficiency improvements"],
        keyQuestions: ["What scheduling approach minimizes changeovers?", "How do we balance efficiency and customer service?", "What's the ROI of scheduling software?"],
        estimatedTime: 30,
        thumbnailCategory: "operations",
      },
      {
        title: "Sustainability Operations Initiative",
        department: "Operations",
        industry: "Manufacturing",
        difficulty: "Medium",
        description: "Develop a sustainability roadmap to reduce environmental impact while maintaining profitability.",
        context: "A manufacturer faces increasing pressure to reduce carbon footprint. Current operations: high energy consumption, significant waste, and complex packaging. Stakeholder demands: customers want sustainable products, investors expect ESG progress, regulators are tightening standards. Budget: $10M over 3 years. Options: renewable energy, waste reduction, sustainable materials, or process optimization.",
        objectives: ["Assess environmental impact", "Develop sustainability roadmap", "Balance environmental and financial objectives"],
        keyQuestions: ["What initiatives deliver biggest environmental impact?", "Can sustainability improvements pay for themselves?", "How do we measure and report progress?"],
        estimatedTime: 35,
        thumbnailCategory: "operations",
      },
      {
        title: "Last-Mile Delivery Optimization",
        department: "Operations",
        industry: "Logistics",
        difficulty: "Hard",
        description: "Optimize last-mile delivery operations to reduce costs and improve customer experience.",
        context: "A regional logistics company faces rising last-mile costs (40% of total delivery cost) and customer expectations for same-day delivery. Current: traditional routing, diesel vehicles, 75% on-time delivery. Considerations: route optimization AI, electric vehicles, gig economy drivers, or micro-fulfillment centers. Each option has different cost/benefit profile and implementation complexity.",
        objectives: ["Analyze last-mile cost drivers", "Evaluate optimization strategies", "Recommend transformation roadmap"],
        keyQuestions: ["What combination of solutions optimizes cost and service?", "Should we own assets or use gig economy?", "What's the path to profitable same-day delivery?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      
      // Strategy Cases (10)
      {
        title: "Digital Transformation Strategy",
        department: "Strategy",
        industry: "Insurance",
        difficulty: "Hard",
        description: "Lead digital transformation of a traditional insurance company facing disruption from insurtech startups.",
        context: "A 100-year-old insurance company is losing market share to digital-native competitors. Legacy systems, manual processes, and traditional agent distribution are cost disadvantages. Customer expectations have shifted to digital-first experiences. They have $200M for digital transformation over 3 years. Must balance transformation with maintaining core business and managing cultural change.",
        objectives: ["Develop digital transformation strategy", "Prioritize transformation initiatives", "Define implementation roadmap"],
        keyQuestions: ["What digital capabilities are must-haves vs. nice-to-haves?", "How do we transform while running the business?", "What operating model supports digital future?"],
        estimatedTime: 50,
        thumbnailCategory: "strategy",
      },
      {
        title: "Market Entry Strategy",
        department: "Strategy",
        industry: "Consumer Goods",
        difficulty: "Medium",
        description: "Develop market entry strategy for a Western brand entering emerging markets.",
        context: "A premium consumer goods brand wants to enter Southeast Asian markets. Strong brand in developed markets but unknown in target region. Market characteristics: growing middle class, different preferences, local competitors, complex distribution. Entry options: direct investment, joint venture, licensing, or acquisition. Need to balance speed, control, and risk.",
        objectives: ["Assess market opportunity", "Evaluate entry mode options", "Develop go-to-market strategy"],
        keyQuestions: ["Which markets should we prioritize?", "What's the optimal entry strategy?", "How do we adapt our product/brand for local market?"],
        estimatedTime: 40,
        thumbnailCategory: "strategy",
      },
      {
        title: "Portfolio Strategy Review",
        department: "Strategy",
        industry: "Conglomerate",
        difficulty: "Medium",
        description: "Conduct portfolio review to identify businesses to grow, hold, or divest.",
        context: "A diversified conglomerate has 8 business units across different industries. Performance varies widely: 3 are market leaders with strong growth, 3 are stable cash cows, 2 are underperforming. Activist investor is pushing for portfolio simplification. Board wants to focus on core strengths and divest non-core assets. Need framework to evaluate each business and develop portfolio strategy.",
        objectives: ["Assess portfolio strategic fit", "Identify businesses to divest or invest in", "Develop portfolio transformation plan"],
        keyQuestions: ["What defines our core vs. non-core businesses?", "Which businesses should we divest?", "How do we communicate strategy to stakeholders?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
      {
        title: "Competitive Response Strategy",
        department: "Strategy",
        industry: "Telecom",
        difficulty: "Easy",
        description: "Develop strategy to respond to aggressive competitive pricing and market share loss.",
        context: "A telecom incumbent is losing market share (down from 35% to 28% in 18 months) to a low-cost competitor offering unlimited plans at 40% lower prices. Options: match pricing (would reduce profit 30%), differentiate on service/quality, bundle services, or focus on high-value segments. Shareholders expect profit growth but market share defense is critical.",
        objectives: ["Analyze competitive dynamics", "Evaluate response options", "Recommend competitive strategy"],
        keyQuestions: ["Should we compete on price or differentiate?", "Can we defend share without sacrificing profit?", "What's our sustainable competitive advantage?"],
        estimatedTime: 35,
        thumbnailCategory: "strategy",
      },
      {
        title: "Innovation Strategy Development",
        department: "Strategy",
        industry: "Healthcare",
        difficulty: "Hard",
        description: "Develop innovation strategy to drive growth in a maturing market.",
        context: "A medical device company faces slowing growth in core markets (3% annually vs. 12% historically). Pipeline is incremental improvements, not breakthrough innovations. Emerging technologies (AI, robotics, digital health) are disrupting the industry. They need an innovation strategy that balances core business optimization with exploring new growth platforms. R&D budget: $100M annually.",
        objectives: ["Assess innovation landscape", "Define innovation portfolio strategy", "Create innovation operating model"],
        keyQuestions: ["Where should we focus innovation efforts?", "How do we balance core and breakthrough innovation?", "What capabilities must we build or acquire?"],
        estimatedTime: 50,
        thumbnailCategory: "strategy",
      },
      {
        title: "Turnaround Strategy",
        department: "Strategy",
        industry: "Retail",
        difficulty: "Hard",
        description: "Develop turnaround strategy for a struggling retailer facing declining sales and profitability.",
        context: "A department store chain has declining same-store sales (-5% annually for 3 years), negative operating cash flow, and market cap down 70%. Issues: outdated stores, weak e-commerce, uncompetitive pricing, and poor merchandise selection. New CEO has 18 months to show progress or face bankruptcy. Need quick wins and long-term transformation.",
        objectives: ["Diagnose root causes of decline", "Develop turnaround plan with quick wins", "Create long-term transformation strategy"],
        keyQuestions: ["What actions stabilize the business immediately?", "Is the business model viable long-term?", "What assets should we monetize to fund transformation?"],
        estimatedTime: 50,
        thumbnailCategory: "strategy",
      },
      {
        title: "Platform Business Model Strategy",
        department: "Strategy",
        industry: "Technology",
        difficulty: "Medium",
        description: "Transform a traditional product company into a platform business model.",
        context: "A software company sells enterprise products ($500M revenue) but wants to become a platform connecting third-party developers and customers. Vision: create app marketplace, open APIs, and developer ecosystem. Challenges: current revenue at risk, need to build two-sided network, and platform economics are different. Success would unlock exponential growth but failure could harm core business.",
        objectives: ["Design platform business model", "Develop transition strategy", "Define success metrics and milestones"],
        keyQuestions: ["How do we monetize the platform?", "What incentives attract developers and customers?", "How do we transition without disrupting revenue?"],
        estimatedTime: 40,
        thumbnailCategory: "strategy",
      },
      {
        title: "Merger Integration Strategy",
        department: "Strategy",
        industry: "Banking",
        difficulty: "Medium",
        description: "Lead post-merger integration of two banks to capture synergies while retaining customers.",
        context: "Two regional banks are merging to create the 4th largest bank in their market. Deal rationale: $150M annual cost synergies and enhanced competitive position. Integration challenges: overlapping branches, duplicate systems, different cultures, and customer retention risk. Timeline: achieve synergies within 18 months. Both legacy brands have loyal customers.",
        objectives: ["Develop integration strategy and roadmap", "Capture synergies while minimizing disruption", "Manage customer and employee retention"],
        keyQuestions: ["How do we sequence integration to minimize risk?", "What's the branch/brand strategy?", "How do we retain customers during integration?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
      {
        title: "Ecosystem Strategy Design",
        department: "Strategy",
        industry: "Automotive",
        difficulty: "Hard",
        description: "Design an ecosystem strategy for an automotive company transitioning to mobility services.",
        context: "An automaker sees the future shifting from vehicle ownership to mobility-as-a-service. They want to build an ecosystem including ride-sharing, vehicle subscription, connected services, and autonomous vehicles. Current strengths: manufacturing, brand, dealer network. Gaps: software, data analytics, platform capabilities. Competitors and tech companies are building similar ecosystems.",
        objectives: ["Define ecosystem vision and strategy", "Identify build/buy/partner decisions", "Develop ecosystem monetization model"],
        keyQuestions: ["What role should we play in the mobility ecosystem?", "Which capabilities do we build vs. partner?", "How do we manage transition from product to services?"],
        estimatedTime: 50,
        thumbnailCategory: "strategy",
      },
      {
        title: "Sustainability Strategy",
        department: "Strategy",
        industry: "Energy",
        difficulty: "Medium",
        description: "Develop sustainability strategy for an oil and gas company transitioning to clean energy.",
        context: "An integrated oil & gas company faces pressure to transition to clean energy. Current business: 90% fossil fuels, 10% renewables. Investors want net-zero commitment, but shareholders expect returns. Options: invest in renewables, carbon capture, hydrogen, or manage decline of fossil fuel business. Energy transition requires $50B capital over 10 years with uncertain returns.",
        objectives: ["Define sustainability vision and targets", "Develop energy transition strategy", "Balance stakeholder expectations"],
        keyQuestions: ["What's our role in the energy transition?", "How fast should we transition away from fossil fuels?", "Can we deliver returns while transforming?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
    ];

    await db.insert(cases).values(casesData);
  }

  // Sessions
  async createSession(session: InsertCaseSession): Promise<CaseSession> {
    const [newSession] = await db.insert(caseSessions).values(session).returning();
    return newSession;
  }

  async getSessionById(id: string): Promise<CaseSession | undefined> {
    const [session] = await db.select().from(caseSessions).where(eq(caseSessions.id, id));
    return session || undefined;
  }

  async getCompletedSessions(userId: string): Promise<CaseSession[]> {
    const sessions = await db.select()
      .from(caseSessions)
      .where(and(
        eq(caseSessions.userId, userId),
        eq(caseSessions.status, "completed")
      ))
      .orderBy(caseSessions.completedAt);
    return sessions;
  }

  async getSessionsByUserId(userId: string): Promise<CaseSession[]> {
    return await db.select().from(caseSessions).where(eq(caseSessions.userId, userId)).orderBy(desc(caseSessions.startedAt));
  }

  async updateSession(id: string, updates: Partial<CaseSession>): Promise<CaseSession | undefined> {
    const [updated] = await db.update(caseSessions).set(updates).where(eq(caseSessions.id, id)).returning();
    return updated || undefined;
  }

  async completeSessionWithProgress(
    sessionId: string,
    sessionUpdates: Partial<CaseSession>,
    userId: string,
    department: string,
    timeSpent: number,
    caseEstimatedTime: number = 30,
    hasFrameworks: boolean = false
  ): Promise<{ unlockedAchievements: string[] }> {
    let unlockedAchievements: string[] = [];
    
    await db.transaction(async (tx) => {
      // Update session only if it's in progress (prevent double completion)
      const [updatedSession] = await tx.update(caseSessions)
        .set(sessionUpdates)
        .where(and(
          eq(caseSessions.id, sessionId),
          eq(caseSessions.status, "in_progress")
        ))
        .returning();

      // If no session was updated, throw error to rollback transaction
      if (!updatedSession) {
        throw new Error("Session not found or already completed");
      }

      // Get or create user progress
      const [progress] = await tx.select()
        .from(userProgress)
        .where(eq(userProgress.userId, userId));

      const score = sessionUpdates.performance?.score || 0;
      const completionDate = new Date();

      // Calculate points earned
      let pointsEarned = score; // Base points from score
      if (timeSpent < caseEstimatedTime) {
        const timeSavingsRatio = 1 - (timeSpent / caseEstimatedTime);
        if (timeSavingsRatio >= 0.3) pointsEarned += 50;
        else if (timeSavingsRatio >= 0.15) pointsEarned += 25;
      }
      if (hasFrameworks) pointsEarned += 25;

      if (!progress) {
        // Create initial progress with gamification
        await tx.insert(userProgress).values({
          userId,
          completedCases: 1,
          averageScore: score,
          totalTimeSpent: timeSpent,
          departmentStats: {
            Finance: department === "Finance" ? 1 : 0,
            Marketing: department === "Marketing" ? 1 : 0,
            Operations: department === "Operations" ? 1 : 0,
            Strategy: department === "Strategy" ? 1 : 0,
          },
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: completionDate.toISOString(),
          totalPoints: Math.round(pointsEarned),
        });
      } else {
        // Update existing progress with gamification
        const newCompletedCases = progress.completedCases + 1;
        const newAverageScore = Math.round(
          (progress.averageScore * progress.completedCases + score) / newCompletedCases
        );
        const newTotalTimeSpent = progress.totalTimeSpent + timeSpent;
        
        const departmentStats = { ...progress.departmentStats };
        if (department in departmentStats) {
          departmentStats[department as keyof typeof departmentStats]++;
        }

        // Calculate streak
        const today = new Date(completionDate);
        today.setHours(0, 0, 0, 0);
        
        let currentStreak = progress.currentStreak;
        let longestStreak = progress.longestStreak;
        
        if (progress.lastActiveDate) {
          const lastActive = new Date(progress.lastActiveDate);
          lastActive.setHours(0, 0, 0, 0);
          const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === 1) {
            // Consecutive day - increment streak
            currentStreak = progress.currentStreak + 1;
          } else if (daysDiff > 1) {
            // Streak broken - reset to 1
            currentStreak = 1;
          }
          // If daysDiff === 0 (same day), keep current streak unchanged
        } else {
          currentStreak = 1;
        }
        
        if (currentStreak > longestStreak) {
          longestStreak = currentStreak;
        }

        await tx.update(userProgress)
          .set({
            completedCases: newCompletedCases,
            averageScore: newAverageScore,
            totalTimeSpent: newTotalTimeSpent,
            departmentStats,
            currentStreak,
            longestStreak,
            lastActiveDate: completionDate.toISOString(),
            totalPoints: progress.totalPoints + Math.round(pointsEarned),
          })
          .where(eq(userProgress.userId, userId));
      }
      
      // Check and unlock achievements
      // FIRST_CASE achievement
      if ((progress?.completedCases || 0) + 1 === 1) {
        const existing = await tx.select().from(achievements)
          .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'FIRST_CASE')));
        if (existing.length === 0) {
          await tx.insert(achievements).values({ userId, achievementType: 'FIRST_CASE' });
          unlockedAchievements.push('FIRST_CASE');
        }
      }
      
      // PERFECT_SCORE achievement
      if (score >= 95) {
        const existing = await tx.select().from(achievements)
          .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'PERFECT_SCORE')));
        if (existing.length === 0) {
          await tx.insert(achievements).values({ userId, achievementType: 'PERFECT_SCORE' });
          unlockedAchievements.push('PERFECT_SCORE');
        }
      }
      
      // SPEED_DEMON achievement
      if (timeSpent <= caseEstimatedTime * 0.7) {
        const existing = await tx.select().from(achievements)
          .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'SPEED_DEMON')));
        if (existing.length === 0) {
          await tx.insert(achievements).values({ userId, achievementType: 'SPEED_DEMON' });
          unlockedAchievements.push('SPEED_DEMON');
        }
      }
      
      // STREAK achievements
      const finalProgress = await tx.select().from(userProgress).where(eq(userProgress.userId, userId));
      if (finalProgress[0]) {
        const streak = finalProgress[0].currentStreak;
        if (streak >= 30) {
          const existing = await tx.select().from(achievements)
            .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'STREAK_30')));
          if (existing.length === 0) {
            await tx.insert(achievements).values({ userId, achievementType: 'STREAK_30' });
            unlockedAchievements.push('STREAK_30');
          }
        } else if (streak >= 7) {
          const existing = await tx.select().from(achievements)
            .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'STREAK_7')));
          if (existing.length === 0) {
            await tx.insert(achievements).values({ userId, achievementType: 'STREAK_7' });
            unlockedAchievements.push('STREAK_7');
          }
        } else if (streak >= 3) {
          const existing = await tx.select().from(achievements)
            .where(and(eq(achievements.userId, userId), eq(achievements.achievementType, 'STREAK_3')));
          if (existing.length === 0) {
            await tx.insert(achievements).values({ userId, achievementType: 'STREAK_3' });
            unlockedAchievements.push('STREAK_3');
          }
        }
      }
    });
    
    return { unlockedAchievements };
  }

  // Progress
  async getProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return progress || undefined;
  }

  async createProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db.insert(userProgress).values(insertProgress).returning();
    return progress;
  }

  async updateProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const [updated] = await db.update(userProgress).set(updates).where(eq(userProgress.userId, userId)).returning();
    return updated || undefined;
  }

  // Bookmarks
  async getBookmarksByUserId(userId: string): Promise<Bookmark[]> {
    return await db.select().from(bookmarks).where(eq(bookmarks.userId, userId)).orderBy(desc(bookmarks.createdAt));
  }

  async createBookmark(insertBookmark: InsertBookmark): Promise<Bookmark> {
    const [bookmark] = await db.insert(bookmarks).values(insertBookmark).returning();
    return bookmark;
  }

  async deleteBookmark(userId: string, caseId: string): Promise<void> {
    await db.delete(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.caseId, caseId)));
  }

  async checkBookmark(userId: string, caseId: string): Promise<boolean> {
    const [bookmark] = await db.select().from(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.caseId, caseId)));
    return !!bookmark;
  }

  // Notes
  async getNotesBySessionId(sessionId: string): Promise<SessionNote[]> {
    return await db.select().from(sessionNotes).where(eq(sessionNotes.sessionId, sessionId)).orderBy(desc(sessionNotes.createdAt));
  }

  async createNote(insertNote: InsertSessionNote): Promise<SessionNote> {
    const [note] = await db.insert(sessionNotes).values(insertNote).returning();
    return note;
  }

  async updateNote(id: string, content: string): Promise<SessionNote | undefined> {
    const [updated] = await db.update(sessionNotes).set({ content, updatedAt: new Date() }).where(eq(sessionNotes.id, id)).returning();
    return updated || undefined;
  }

  async deleteNote(id: string): Promise<void> {
    await db.delete(sessionNotes).where(eq(sessionNotes.id, id));
  }

  // Achievements
  async getAchievementsByUserId(userId: string): Promise<Achievement[]> {
    return await db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db.insert(achievements).values(insertAchievement).returning();
    return achievement;
  }

  async checkAchievement(userId: string, achievementType: string): Promise<boolean> {
    const [achievement] = await db.select().from(achievements).where(and(eq(achievements.userId, userId), eq(achievements.achievementType, achievementType)));
    return !!achievement;
  }

  // Leaderboard
  async getLeaderboard(limit: number = 10): Promise<Array<{ user: User; progress: UserProgress }>> {
    const topUsers = await db
      .select()
      .from(userProgress)
      .orderBy(desc(userProgress.totalPoints))
      .limit(limit);

    const leaderboard = await Promise.all(
      topUsers.map(async (progress) => {
        const user = await this.getUser(progress.userId);
        return { user: user!, progress };
      })
    );

    return leaderboard.filter(entry => entry.user !== undefined);
  }
}

export const storage = new DatabaseStorage();
