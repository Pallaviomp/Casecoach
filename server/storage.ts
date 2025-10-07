import { 
  type Case, type InsertCase,
  type CaseSession, type InsertCaseSession,
  type UserProgress, type InsertUserProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Cases
  getAllCases(): Promise<Case[]>;
  getCaseById(id: string): Promise<Case | undefined>;
  
  // Sessions
  createSession(session: InsertCaseSession): Promise<CaseSession>;
  getSessionById(id: string): Promise<CaseSession | undefined>;
  updateSession(id: string, updates: Partial<CaseSession>): Promise<CaseSession | undefined>;
  
  // Progress
  getProgress(): Promise<UserProgress>;
  updateProgress(updates: Partial<UserProgress>): Promise<UserProgress>;
}

export class MemStorage implements IStorage {
  private cases: Map<string, Case>;
  private sessions: Map<string, CaseSession>;
  private progress: UserProgress;

  constructor() {
    this.cases = new Map();
    this.sessions = new Map();
    this.progress = {
      id: randomUUID(),
      completedCases: 0,
      averageScore: 0,
      totalTimeSpent: 0,
      departmentStats: {
        Finance: 0,
        Marketing: 0,
        Operations: 0,
        Strategy: 0,
      },
    };
    
    this.seedCases();
  }

  private seedCases() {
    const casesData: InsertCase[] = [
      // Finance Cases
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
        difficulty: "Easy",
        description: "Establish a sustainable dividend policy for a utility company balancing shareholder returns with growth investments.",
        context: "A regulated utility generates stable cash flows of $400M annually. Current dividend payout ratio is 45%, but shareholders are demanding higher returns. The company also needs to invest $200M annually in grid modernization over the next 5 years. Management is considering raising the payout ratio to 60% or implementing a share buyback program.",
        objectives: ["Design sustainable dividend policy", "Balance growth investments with returns", "Assess financial flexibility"],
        keyQuestions: ["What payout ratio is sustainable long-term?", "Should the company prioritize dividends or buybacks?", "How will this affect the balance sheet and credit rating?"],
        estimatedTime: 25,
        thumbnailCategory: "finance",
      },
      {
        title: "Forex Hedging Strategy",
        department: "Finance",
        industry: "Manufacturing",
        difficulty: "Medium",
        description: "Design a comprehensive FX hedging program for a manufacturer with significant international exposure.",
        context: "A US manufacturer generates 60% of revenue internationally (30% EUR, 20% CNY, 10% GBP). COGS is 70% domestic. The strong dollar has compressed margins by 300bps over the past year. The CFO needs a hedging strategy that protects margins while maintaining flexibility for competitive pricing.",
        objectives: ["Quantify FX exposure and risk", "Design appropriate hedging strategy", "Evaluate hedging instruments and costs"],
        keyQuestions: ["What percentage of exposure should be hedged?", "Which instruments are most cost-effective?", "How should we balance protection vs. upside capture?"],
        estimatedTime: 40,
        thumbnailCategory: "finance",
      },
      {
        title: "IPO Readiness Assessment",
        department: "Finance",
        industry: "Technology",
        difficulty: "Medium",
        description: "Evaluate a high-growth SaaS company's readiness for an IPO and recommend optimal timing.",
        context: "A SaaS company with $200M ARR and 60% YoY growth is considering an IPO. They're currently profitable with 15% EBITDA margins. The company has strong unit economics (LTV/CAC of 5:1) and 120% net revenue retention. However, they have limited public company experience on the management team and some accounting controls need strengthening.",
        objectives: ["Assess IPO readiness across all dimensions", "Identify gaps and remediation timeline", "Recommend optimal IPO timing and structure"],
        keyQuestions: ["Is the company ready for public markets scrutiny?", "What are the key readiness gaps?", "Should they pursue IPO now or wait 12-18 months?"],
        estimatedTime: 45,
        thumbnailCategory: "finance",
      },
      {
        title: "Distressed Debt Restructuring",
        department: "Finance",
        industry: "Energy",
        difficulty: "Hard",
        description: "Develop a restructuring plan for an overleveraged energy company facing covenant violations.",
        context: "An oil & gas company has $3B debt and is facing covenant violations due to sustained low commodity prices. EBITDA has fallen from $600M to $300M. The company has valuable reserves but needs time for prices to recover. Creditors include senior secured ($1.5B), unsecured notes ($1B), and mezzanine debt ($500M).",
        objectives: ["Assess enterprise value and recovery scenarios", "Design equitable restructuring plan", "Negotiate with multiple creditor classes"],
        keyQuestions: ["What is the sustainable capital structure?", "How should losses be allocated among creditor classes?", "Should this be an in-court or out-of-court restructuring?"],
        estimatedTime: 55,
        thumbnailCategory: "finance",
      },

      // Marketing Cases
      {
        title: "D2C Brand Launch Strategy",
        department: "Marketing",
        industry: "Consumer Goods",
        difficulty: "Medium",
        description: "Launch a direct-to-consumer brand in a crowded market with limited budget.",
        context: "A new sustainable skincare brand has $2M to launch D2C in the next 6 months. The market is saturated with established players spending $50M+ on marketing. The brand has strong product differentiation (ocean-friendly, dermatologist-tested) but no brand awareness. Target: acquire 10,000 customers in year one with LTV/CAC > 3:1.",
        objectives: ["Develop go-to-market strategy", "Optimize marketing channel mix", "Build sustainable growth engine"],
        keyQuestions: ["Which channels offer best ROI for customer acquisition?", "How should we differentiate in messaging?", "What is the optimal launch sequence?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      {
        title: "Brand Repositioning Challenge",
        department: "Marketing",
        industry: "Automotive",
        difficulty: "Hard",
        description: "Reposition a legacy automotive brand to appeal to younger demographics while retaining core customers.",
        context: "A 75-year-old automotive brand is losing relevance with buyers under 40. Current customer base: average age 58, declining 5% annually. Competitors have successfully repositioned (e.g., Volvo with safety + sustainability). The brand has strong heritage in reliability but is perceived as boring. Budget: $50M for repositioning campaign.",
        objectives: ["Define new brand positioning", "Design multichannel campaign", "Measure brand perception shift"],
        keyQuestions: ["How do we honor heritage while signaling change?", "What messages resonate with younger buyers?", "How do we avoid alienating current customers?"],
        estimatedTime: 50,
        thumbnailCategory: "marketing",
      },
      {
        title: "Product Launch Optimization",
        department: "Marketing",
        industry: "Technology",
        difficulty: "Easy",
        description: "Optimize the launch strategy for a new SaaS product entering a competitive market.",
        context: "A B2B SaaS company is launching a project management tool in a market dominated by Asana, Monday, and Jira. The product has unique AI-powered automation features and is priced 30% below competitors. The company has $500K marketing budget and needs 1,000 paying customers in 6 months to hit targets.",
        objectives: ["Develop product launch plan", "Identify target customer segments", "Optimize budget allocation"],
        keyQuestions: ["Which segment should we target first?", "How do we demonstrate AI value in messaging?", "What launch tactics will drive fastest adoption?"],
        estimatedTime: 35,
        thumbnailCategory: "marketing",
      },
      {
        title: "Customer Segmentation Strategy",
        department: "Marketing",
        industry: "Financial Services",
        difficulty: "Medium",
        description: "Develop a data-driven customer segmentation and personalization strategy for a digital bank.",
        context: "A digital bank with 500K customers wants to move from mass marketing to personalized campaigns. They have rich behavioral data but currently send the same messages to all customers. Analysis shows distinct segments: young professionals (30%), families (25%), retirees (20%), small business owners (15%), students (10%). Budget: $3M annually for personalized marketing.",
        objectives: ["Define customer segments and personas", "Design personalization strategy", "Measure incremental revenue impact"],
        keyQuestions: ["How should we prioritize segments?", "What personalization tactics drive highest ROI?", "How do we measure success?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      {
        title: "Marketing Mix Modeling",
        department: "Marketing",
        industry: "Retail",
        difficulty: "Hard",
        description: "Build a marketing mix model to optimize $100M annual marketing budget across channels.",
        context: "A retailer spends $100M annually across channels: TV (40%), Digital (35%), Print (15%), Radio (10%). Revenue has plateaued despite increased spending. They need to understand true incrementality of each channel and optimize allocation. Challenge: attribution is difficult with multiple touchpoints and online/offline mix.",
        objectives: ["Quantify channel effectiveness and incrementality", "Optimize budget allocation", "Improve marketing ROI"],
        keyQuestions: ["Which channels are over/under-invested?", "What is the marginal ROI of each channel?", "How should budget be reallocated for 20% ROI improvement?"],
        estimatedTime: 50,
        thumbnailCategory: "marketing",
      },
      {
        title: "Influencer Marketing Program Design",
        department: "Marketing",
        industry: "Fashion",
        difficulty: "Easy",
        description: "Create an influencer marketing strategy for a fashion brand targeting Gen Z consumers.",
        context: "A fashion brand wants to build an influencer program to reach Gen Z (50% of target market). Budget: $1M annually. Options: macro-influencers (100K+ followers, $50K/post), micro-influencers (10-50K followers, $2K/post), or nano-influencers (<10K, $200-500/post). Goal: drive 25% of revenue from Gen Z within 18 months.",
        objectives: ["Design influencer partnership strategy", "Determine optimal influencer mix", "Establish measurement framework"],
        keyQuestions: ["Should we focus on reach or engagement?", "How many influencers of each tier?", "How do we ensure authentic brand alignment?"],
        estimatedTime: 30,
        thumbnailCategory: "marketing",
      },
      {
        title: "Pricing Strategy Overhaul",
        department: "Marketing",
        industry: "SaaS",
        difficulty: "Medium",
        description: "Redesign pricing and packaging for a SaaS product to maximize revenue and customer lifetime value.",
        context: "A SaaS company has a simple 3-tier pricing model ($49, $99, $199/month) but 80% of customers choose the middle tier, suggesting money is being left on the table. Competitor analysis shows more sophisticated value-based pricing. The company wants to increase ARPU by 30% without hurting conversion rates.",
        objectives: ["Analyze current pricing effectiveness", "Design new pricing structure", "Plan migration strategy for existing customers"],
        keyQuestions: ["Should we move to usage-based or value-based pricing?", "How many tiers is optimal?", "How do we migrate existing customers?"],
        estimatedTime: 40,
        thumbnailCategory: "marketing",
      },
      {
        title: "Content Marketing Strategy",
        department: "Marketing",
        industry: "B2B Technology",
        difficulty: "Easy",
        description: "Build a content marketing engine to drive inbound leads for an enterprise software company.",
        context: "An enterprise software company relies heavily on outbound sales but wants to build an inbound engine. Current state: blog with 5K monthly visitors, no content strategy. Goal: generate 500 qualified leads/month through content within 12 months. Budget: $500K for content production and distribution.",
        objectives: ["Develop content strategy and editorial calendar", "Identify high-intent topics and formats", "Build lead conversion funnel"],
        keyQuestions: ["What content types resonate with our ICP?", "How do we balance SEO vs. thought leadership?", "What metrics should we track?"],
        estimatedTime: 35,
        thumbnailCategory: "marketing",
      },
      {
        title: "Loyalty Program Development",
        department: "Marketing",
        industry: "Hospitality",
        difficulty: "Medium",
        description: "Design a next-generation loyalty program for a hotel chain to increase repeat bookings and customer lifetime value.",
        context: "A mid-sized hotel chain (50 properties) wants to overhaul its loyalty program. Current program has 100K members but only 25% are active. Competitors offer tiered benefits, mobile apps, and partnerships. The chain has identified that repeat customers have 3x higher lifetime value. Budget: $5M for program development and first-year rewards.",
        objectives: ["Design compelling loyalty program structure", "Determine rewards and tier benefits", "Build financial model for program"],
        keyQuestions: ["What benefits drive repeat bookings?", "How do we balance reward costs with incremental revenue?", "Should we pursue coalition partnerships?"],
        estimatedTime: 45,
        thumbnailCategory: "marketing",
      },
      {
        title: "Crisis Communication Plan",
        department: "Marketing",
        industry: "Food & Beverage",
        difficulty: "Hard",
        description: "Manage a product recall crisis and rebuild brand trust for a food company.",
        context: "A food company faces a recall of its flagship product due to contamination affecting 2% of units. Social media backlash is growing, stock is down 30%, and retailers are pulling products. The company has strong safety record historically but this is their first major incident. They need to manage the crisis, protect brand equity, and plan the comeback.",
        objectives: ["Develop crisis communication strategy", "Plan brand recovery campaign", "Minimize long-term brand damage"],
        keyQuestions: ["How do we balance transparency with damage control?", "When should we relaunch the product?", "How do we rebuild consumer trust?"],
        estimatedTime: 45,
        thumbnailCategory: "marketing",
      },

      // Operations Cases
      {
        title: "Supply Chain Resilience Redesign",
        department: "Operations",
        industry: "Electronics",
        difficulty: "Hard",
        description: "Redesign a global supply chain to improve resilience while managing cost increases.",
        context: "An electronics manufacturer faced $200M in losses from supply chain disruptions last year. Current state: 70% of components from single region, minimal inventory buffers, complex multi-tier supply base. They need to build resilience but can only accept 5-8% cost increase. Options include nearshoring, dual sourcing, and safety stock.",
        objectives: ["Assess supply chain vulnerabilities", "Design resilient supply chain network", "Balance cost vs. resilience trade-offs"],
        keyQuestions: ["Which components need dual sourcing vs. safety stock?", "What is optimal inventory positioning strategy?", "How should we phase the transformation?"],
        estimatedTime: 50,
        thumbnailCategory: "operations",
      },
      {
        title: "Manufacturing Footprint Optimization",
        department: "Operations",
        industry: "Automotive",
        difficulty: "Medium",
        description: "Optimize a global manufacturing network to reduce costs while improving service levels.",
        context: "An auto parts supplier operates 15 plants globally with significant underutilization (60% avg). They're losing money on 5 plants but face political pressure and union contracts. Transportation costs are 12% of revenue. Analysis shows potential $100M savings from network optimization, but execution is complex.",
        objectives: ["Optimize plant footprint and capacity", "Minimize disruption during transition", "Deliver cost savings while improving service"],
        keyQuestions: ["Which plants should be closed or consolidated?", "How do we manage workforce implications?", "What is the optimal transition timeline?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      {
        title: "Warehouse Automation Decision",
        department: "Operations",
        industry: "E-commerce",
        difficulty: "Medium",
        description: "Evaluate automation investment for a high-growth e-commerce fulfillment network.",
        context: "An e-commerce company's fulfillment costs are rising 15% annually due to labor shortages and wage inflation. They're considering $50M investment in automation (robots, AI picking systems) that promises 40% cost reduction but requires 3-year implementation. Current throughput: 100K orders/day growing to 300K in 3 years.",
        objectives: ["Assess automation business case", "Evaluate implementation risks", "Design phased rollout plan"],
        keyQuestions: ["What is the ROI and payback period?", "Should we automate all facilities or pilot first?", "How do we manage the transition without disrupting operations?"],
        estimatedTime: 40,
        thumbnailCategory: "operations",
      },
      {
        title: "Quality Management System Overhaul",
        department: "Operations",
        industry: "Pharmaceuticals",
        difficulty: "Hard",
        description: "Transform quality management to reduce defects and ensure regulatory compliance.",
        context: "A pharma manufacturer has rising defect rates (from 2% to 5%) and received FDA warning letters. Root cause analysis shows outdated quality systems, insufficient training, and poor data visibility. They must reduce defects to <1% within 18 months while maintaining production. Investment budget: $30M for systems and training.",
        objectives: ["Diagnose quality system gaps", "Design comprehensive improvement program", "Ensure regulatory compliance"],
        keyQuestions: ["What are the root causes of quality issues?", "How do we implement changes without disrupting production?", "What technology investments are needed?"],
        estimatedTime: 50,
        thumbnailCategory: "operations",
      },
      {
        title: "Lean Manufacturing Implementation",
        department: "Operations",
        industry: "Industrial",
        difficulty: "Easy",
        description: "Implement lean manufacturing principles to reduce waste and improve productivity by 25%.",
        context: "An industrial manufacturer has identified significant waste: excess inventory ($20M), long changeover times (4 hours), and low OEE (65%). Management wants to implement lean manufacturing to improve productivity 25% and reduce working capital $15M. The plant has 500 employees with limited lean experience.",
        objectives: ["Identify and prioritize waste reduction opportunities", "Design lean transformation roadmap", "Build capability and culture"],
        keyQuestions: ["Where should we start for quick wins?", "How do we engage the workforce in the transformation?", "What is realistic timeline for 25% improvement?"],
        estimatedTime: 35,
        thumbnailCategory: "operations",
      },
      {
        title: "Capacity Planning Crisis",
        department: "Operations",
        industry: "Chemicals",
        difficulty: "Medium",
        description: "Resolve a capacity crunch threatening customer commitments and revenue growth.",
        context: "A chemical manufacturer is at 95% capacity utilization with demand growing 20% annually. Lead time for new capacity is 3 years and costs $200M. They're turning away $50M in orders this year. Short-term options: overtime, debottlenecking, outsourcing. Must decide on both immediate relief and long-term capacity strategy.",
        objectives: ["Quantify capacity gaps and constraints", "Develop short and long-term capacity plan", "Optimize capital deployment"],
        keyQuestions: ["What quick wins can add capacity in 6-12 months?", "Should we build or partner for long-term capacity?", "How do we prioritize customer commitments?"],
        estimatedTime: 40,
        thumbnailCategory: "operations",
      },
      {
        title: "Procurement Transformation",
        department: "Operations",
        industry: "Healthcare",
        difficulty: "Medium",
        description: "Transform procurement function to achieve $100M in savings while improving supplier quality.",
        context: "A healthcare system spends $2B annually across fragmented procurement. They have 500+ suppliers for similar items, limited leverage, and inconsistent quality. Analysis shows $100M (5%) savings opportunity through consolidation, strategic sourcing, and contract optimization. Challenge: decentralized decision-making across 20 hospitals.",
        objectives: ["Design procurement transformation program", "Identify and capture savings opportunities", "Improve supplier quality and compliance"],
        keyQuestions: ["How do we consolidate spending while respecting clinical preferences?", "Which categories offer highest savings potential?", "How do we govern procurement across the system?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      {
        title: "Production Scheduling Optimization",
        department: "Operations",
        industry: "Food Manufacturing",
        difficulty: "Easy",
        description: "Optimize production scheduling to reduce changeover time and improve on-time delivery.",
        context: "A food manufacturer produces 50 SKUs on shared lines. Current scheduling approach causes excessive changeovers (30% of production time), missed delivery dates (15% late), and high inventory ($25M). Advanced scheduling software promises 40% reduction in changeover time and 20% inventory reduction for $2M investment.",
        objectives: ["Analyze current scheduling inefficiencies", "Design optimal scheduling approach", "Quantify improvement opportunities"],
        keyQuestions: ["What scheduling rules optimize changeovers vs. service?", "Should we invest in advanced planning software?", "How do we balance production efficiency with customer service?"],
        estimatedTime: 30,
        thumbnailCategory: "operations",
      },
      {
        title: "Sustainability in Operations",
        department: "Operations",
        industry: "Apparel",
        difficulty: "Medium",
        description: "Transform operations to achieve carbon neutrality while maintaining profitability.",
        context: "An apparel company committed to carbon neutrality by 2030. Current carbon footprint: 500K tons CO2 annually (60% supply chain, 25% manufacturing, 15% transportation). They need to reduce emissions 90% and offset remainder. Sustainable materials cost 15-20% more, renewable energy requires $50M investment. Consumers willing to pay 5-10% premium.",
        objectives: ["Develop carbon reduction roadmap", "Assess cost implications and funding", "Maintain business profitability"],
        keyQuestions: ["What initiatives offer biggest emissions reduction?", "How do we finance the transition?", "Can we maintain margins while going sustainable?"],
        estimatedTime: 45,
        thumbnailCategory: "operations",
      },
      {
        title: "Last-Mile Delivery Optimization",
        department: "Operations",
        industry: "Logistics",
        difficulty: "Hard",
        description: "Redesign last-mile delivery network to reduce costs 30% while improving customer experience.",
        context: "A logistics company's last-mile costs are 50% above industry benchmark. Current model: company-owned fleet in major cities, contractors in secondary markets. Analyzing route optimization, delivery density, vehicle mix, and alternative models (gig economy, micro-fulfillment centers, lockers). Must reduce costs 30% while maintaining/improving delivery speeds.",
        objectives: ["Diagnose cost drivers and inefficiencies", "Design optimized delivery network", "Evaluate alternative delivery models"],
        keyQuestions: ["What's the right mix of owned fleet vs. contractors?", "Should we invest in micro-fulfillment centers?", "How do we improve delivery density?"],
        estimatedTime: 50,
        thumbnailCategory: "operations",
      },

      // Strategy Cases
      {
        title: "Digital Transformation Strategy",
        department: "Strategy",
        industry: "Insurance",
        difficulty: "Hard",
        description: "Develop a comprehensive digital transformation strategy for a traditional insurance company.",
        context: "A 100-year-old insurer is losing market share to digital natives. Current state: 80% of sales through agents, paper-based processes, legacy systems. Digital competitors acquire customers at 1/3 the cost and have 20-point higher NPS. The company has $500M to invest in transformation over 3 years. Must decide between incremental digitization vs. building digital-native business.",
        objectives: ["Define digital transformation vision and strategy", "Prioritize transformation initiatives", "Build business case and roadmap"],
        keyQuestions: ["Should we transform the core or build separate digital business?", "What capabilities must we build vs. buy vs. partner?", "How do we manage cannibalization of agent channel?"],
        estimatedTime: 55,
        thumbnailCategory: "strategy",
      },
      {
        title: "Market Entry Strategy",
        department: "Strategy",
        industry: "Consumer Goods",
        difficulty: "Medium",
        description: "Develop market entry strategy for a consumer brand expanding into Southeast Asia.",
        context: "A US consumer brand with strong North American presence wants to enter Southeast Asia. Market size: $5B growing 12% annually. Competition: 3 global players with 60% share, local brands fragmented. Entry options: organic build, acquisition ($200M target available), or partnership with regional distributor. Target: $100M revenue in 5 years.",
        objectives: ["Assess market attractiveness and entry barriers", "Evaluate entry mode options", "Develop go-to-market strategy"],
        keyQuestions: ["Which countries should we prioritize?", "Should we buy, build, or partner?", "How do we adapt our product and positioning for local markets?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
      {
        title: "Portfolio Strategy Review",
        department: "Strategy",
        industry: "Conglomerate",
        difficulty: "Hard",
        description: "Conduct strategic review of a conglomerate's portfolio to unlock shareholder value.",
        context: "A conglomerate has 8 business units across industries with widely varying performance. Combined entity trades at 30% discount to sum-of-parts. Activist investor is pushing for break-up. Portfolio includes: high-growth tech (25% margins), mature industrial (12% margins), struggling retail (5% margins). Board considering: divestitures, spin-offs, or operating improvements.",
        objectives: ["Assess portfolio strategic fit and performance", "Identify value creation opportunities", "Recommend portfolio actions"],
        keyQuestions: ["Which businesses should be kept, sold, or spun off?", "How do we maximize value in each scenario?", "What is the optimal portfolio configuration?"],
        estimatedTime: 55,
        thumbnailCategory: "strategy",
      },
      {
        title: "Competitive Response Strategy",
        department: "Strategy",
        industry: "Telecommunications",
        difficulty: "Medium",
        description: "Develop strategic response to a disruptive competitor threatening market position.",
        context: "A telecom incumbent is losing customers to a new entrant offering unlimited data at 40% lower prices. The disruptor has taken 8% market share in 18 months and is well-funded. Incumbent has superior network but higher cost structure. Options: price match (would reduce EBITDA 20%), differentiate on quality/service, or focus on high-value segments.",
        objectives: ["Assess competitive threat and implications", "Evaluate response options", "Develop counter-strategy"],
        keyQuestions: ["Should we compete on price or differentiate?", "How do we protect our most valuable customers?", "What structural changes are needed in our cost base?"],
        estimatedTime: 40,
        thumbnailCategory: "strategy",
      },
      {
        title: "Innovation Strategy Development",
        department: "Strategy",
        industry: "Technology",
        difficulty: "Medium",
        description: "Design an innovation strategy to maintain competitive advantage in a fast-evolving market.",
        context: "A tech company has thrived on incremental innovation but faces disruption from AI and new business models. R&D is 12% of revenue but mostly sustaining innovation. They need to balance core business optimization with breakthrough innovation. Considering: corporate ventures, partnerships, acquisitions, or internal labs. Budget: $200M annually.",
        objectives: ["Define innovation strategy and portfolio approach", "Establish governance and funding model", "Build innovation capabilities"],
        keyQuestions: ["What mix of sustaining vs. disruptive innovation?", "How should we organize and fund innovation?", "Build, buy, or partner for new capabilities?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
      {
        title: "Turnaround Strategy",
        department: "Strategy",
        industry: "Retail",
        difficulty: "Hard",
        description: "Develop turnaround strategy for a struggling retailer facing bankruptcy.",
        context: "A department store chain is losing $200M annually with declining sales (-15% YoY). They have 18 months of liquidity left. Root causes: outdated store formats, weak e-commerce, declining malls, poor inventory management. The board hired a new CEO who must develop a credible turnaround plan to secure stakeholder support and avoid bankruptcy.",
        objectives: ["Diagnose root causes of decline", "Develop comprehensive turnaround plan", "Secure stakeholder support"],
        keyQuestions: ["Is the business model salvageable or should we pivot?", "Which initiatives provide fastest path to profitability?", "How do we fund the transformation?"],
        estimatedTime: 55,
        thumbnailCategory: "strategy",
      },
      {
        title: "Platform Business Model Design",
        department: "Strategy",
        industry: "Healthcare",
        difficulty: "Hard",
        description: "Transform a linear healthcare business into a platform connecting patients, providers, and payers.",
        context: "A healthcare services company wants to evolve from linear service provider to platform business. Current: $2B revenue from owned facilities. Vision: platform connecting 10K providers with millions of patients, taking commission on transactions. Challenges: network effects, regulatory complexity, competitive moats. Requires $100M investment over 3 years.",
        objectives: ["Design platform business model", "Develop multi-sided market strategy", "Build competitive moats"],
        keyQuestions: ["How do we solve the chicken-and-egg problem?", "What is our monetization strategy?", "How do we prevent disintermediation?"],
        estimatedTime: 50,
        thumbnailCategory: "strategy",
      },
      {
        title: "Merger Integration Strategy",
        department: "Strategy",
        industry: "Banking",
        difficulty: "Medium",
        description: "Develop post-merger integration strategy to capture synergies while retaining customers.",
        context: "Two regional banks are merging in a $15B deal. Combined entity will be #3 in the market. Projected synergies: $500M (60% cost, 40% revenue). Integration challenges: different cultures, overlapping branches, incompatible systems, customer retention risk (15% historically in similar deals). They have 18 months to integrate and capture synergies.",
        objectives: ["Design integration strategy and priorities", "Maximize synergy capture", "Minimize customer and talent attrition"],
        keyQuestions: ["What should integration priorities and sequencing be?", "How do we retain customers and key talent?", "What quick wins can build momentum?"],
        estimatedTime: 45,
        thumbnailCategory: "strategy",
      },
      {
        title: "Ecosystem Strategy",
        department: "Strategy",
        industry: "Automotive",
        difficulty: "Hard",
        description: "Develop ecosystem strategy for an automaker's transition to mobility services.",
        context: "An automaker wants to move beyond vehicle sales to mobility ecosystem (ridesharing, subscriptions, charging, insurance). Current revenue: $50B (95% vehicle sales). Vision: 30% from services by 2030. Must decide: which services to offer, build vs. partner, platform strategy. Mobility market is $200B but highly competitive with low margins.",
        objectives: ["Define ecosystem strategy and boundaries", "Evaluate build vs. partner decisions", "Develop business model and economics"],
        keyQuestions: ["Which services should we own vs. orchestrate?", "How do we build the platform and attract partners?", "What are realistic revenue and margin expectations?"],
        estimatedTime: 55,
        thumbnailCategory: "strategy",
      },
      {
        title: "Sustainability Strategy",
        department: "Strategy",
        industry: "Oil & Gas",
        difficulty: "Hard",
        description: "Develop long-term strategy for an oil company to transition to sustainable energy.",
        context: "An oil major faces existential challenge: fossil fuel demand peaking by 2030. Current: $100B revenue, 95% from oil/gas. They must transition to sustainable energy while maintaining shareholder returns. Options: renewable energy (wind, solar), hydrogen, carbon capture, or focus on gas as transition fuel. Competitors pursuing different strategies with mixed success.",
        objectives: ["Define energy transition strategy", "Balance short-term returns with long-term positioning", "Develop credible decarbonization pathway"],
        keyQuestions: ["What is our sustainable energy portfolio?", "How fast should we transition vs. optimize legacy business?", "How do we maintain competitiveness during transition?"],
        estimatedTime: 60,
        thumbnailCategory: "strategy",
      },
    ];

    casesData.forEach((caseData) => {
      const id = randomUUID();
      this.cases.set(id, { id, ...caseData });
    });
  }

  async getAllCases(): Promise<Case[]> {
    return Array.from(this.cases.values());
  }

  async getCaseById(id: string): Promise<Case | undefined> {
    return this.cases.get(id);
  }

  async createSession(insertSession: InsertCaseSession): Promise<CaseSession> {
    const id = randomUUID();
    const session: CaseSession = { id, ...insertSession };
    this.sessions.set(id, session);
    return session;
  }

  async getSessionById(id: string): Promise<CaseSession | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<CaseSession>): Promise<CaseSession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async getProgress(): Promise<UserProgress> {
    return this.progress;
  }

  async updateProgress(updates: Partial<UserProgress>): Promise<UserProgress> {
    this.progress = { ...this.progress, ...updates };
    return this.progress;
  }
}

export const storage = new MemStorage();
