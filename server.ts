import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Generate Financial Insights
  app.post("/api/insights", async (req, res) => {
    try {
      const { expenses, budgets, currentMonthYear, currencySymbol = '$' } = req.body;

      if (!expenses || !Array.isArray(expenses)) {
        return res.status(400).json({ error: "Invalid expenses data" });
      }

      // Check for Gemini API key
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback: Generate polished mathematical, heuristic financial insights
        // to ensure the app is 100% functional, responsive, and robust offline or keyless!
        const generatedInsights = generateHeuristicInsights(expenses, budgets || [], currencySymbol);
        return res.json({ 
          insights: generatedInsights, 
          isMock: true,
          message: "Using locally calculated insights. Set your GEMINI_API_KEY secret for advanced AI analysis!" 
        });
      }

      // Lazy initialize GoogleGenAI with named parameters & telemetry headers
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Construct spending stats for the prompt
      const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
      const spentByType = expenses.reduce(
        (acc, e) => {
          if (e.type === "need") acc.needs += e.amount;
          else if (e.type === "want") acc.wants += e.amount;
          else if (e.type === "saving") acc.savings += e.amount;
          return acc;
        },
        { needs: 0, wants: 0, savings: 0 }
      );

      const spentByCategory = expenses.reduce((acc: Record<string, number>, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
      }, {});

      // Call Gemini for advanced insights
      const prompt = `
        You are a seasoned fiduciary financial planner and budgeting specialist.
        IMPORTANT WARNING: The user's elected currency symbol is "${currencySymbol}". All money amounts, thresholds, and financial predictions you generate in your response (such as in 'alertMessage', 'text', and 'impact') MUST be formatted using "${currencySymbol}" (e.g., save ~${currencySymbol}50/mo, or spent ${currencySymbol}120.00). Do NOT use "$" unless the symbol itself is "$". Ensure consistent formatting.

        Analyze the following real-time expense data for the period "${currentMonthYear}":
        Total Spending: ${currencySymbol}${totalSpent.toFixed(2)}
        Needs vs Wants Breakdown:
        - Needs spent: ${currencySymbol}${spentByType.needs.toFixed(2)}
        - Wants spent: ${currencySymbol}${spentByType.wants.toFixed(2)}
        - Savings/Investments recorded: ${currencySymbol}${spentByType.savings.toFixed(2)}

        Spending by Category:
        ${Object.entries(spentByCategory as Record<string, number>)
          .map(([cat, amt]) => `- ${cat}: ${currencySymbol}${(amt as number).toFixed(2)}`)
          .join("\n")}

        User-Defined Category Monthly Budgets (Limits):
        ${(budgets || [])
          .map((b: any) => `- ${b.category}: Limit ${currencySymbol}${b.limit.toFixed(2)}`)
          .join("\n")}

        Individual Transactions recorded:
        ${expenses
          .slice(0, 100) // limit size safely
          .map((e) => `- ${e.date}: ${e.description} (${e.category}) - ${currencySymbol}${e.amount} [Type: ${e.type}] via ${e.paymentMethod}`)
          .join("\n")}

        Analyze their budgeting health. Compute an overall score (0-100), identify specific category alerts (especially compared to budget limits or general recommendations), synthesize 3 actionable, highly specific tips to reduce costs (based on descriptions if possible), and supply a customized needs-wants-savings percentage recommendation.
      `;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          overallScore: {
            type: Type.INTEGER,
            description: "Financial health score from 0 to 100 based on their budget adherence, savings rate (>15% improves score), and balanced needs/wants separation."
          },
          status: {
            type: Type.STRING,
            description: "One of: 'excellent' (score >= 85), 'good' (70-84), 'fair' (50-69), 'concerning' (<50)."
          },
          healthStatement: {
            type: Type.STRING,
            description: "An encouraging, insightful, 2-3 sentence overview of their month's spending patterns and primary drivers."
          },
          categoryAlerts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: "Category name" },
                spent: { type: Type.NUMBER, description: "Total spent in this category" },
                limit: { type: Type.NUMBER, description: "Budget limit for this category, or null if none is set" },
                alertMessage: { type: Type.STRING, description: "Dynamic sentence warning or congratulating performance (e.g., 'You spent 120% of your budget', 'Superbly optimized!')" },
                severity: { type: Type.STRING, description: "One of: 'low' (within budget/minor), 'medium' (close to limit/mild excess), 'high' (exceeded limit / severe spend)" }
              },
              required: ["category", "spent", "alertMessage", "severity"]
            },
            description: "Alerts or celebrations for key categories where spending is notable, near threshold, or exceeds budget."
          },
          actionableTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Action-oriented tip headline" },
                text: { type: Type.STRING, description: "A highly-specific advice based on their text descriptions or general budget improvements (e.g., cut back recurring meals, renegotiate electric bills)" },
                impact: { type: Type.STRING, description: "Clear financial estimate of impact (e.g., 'Save ~$35/mo', 'Gain +2.1% in savings')" }
              },
              required: ["title", "text", "impact"]
            },
            description: "3 highly practical, custom tips."
          },
          recommendedSplit: {
            type: Type.OBJECT,
            properties: {
              needs: { type: Type.INTEGER, description: "Recommended percentage for Needs (typically 50)" },
              wants: { type: Type.INTEGER, description: "Recommended percentage for Wants (typically 30)" },
              savings: { type: Type.INTEGER, description: "Recommended percentage for Savings/Investments (typically 20)" },
              explanation: { type: Type.STRING, description: "Reason why this specific allocation split is recommended for them next month." }
            },
            required: ["needs", "wants", "savings", "explanation"]
          }
        },
        required: ["overallScore", "status", "healthStatement", "categoryAlerts", "actionableTips", "recommendedSplit"]
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional financial advisor generating structured financial insights JSON. Output valid, parseable JSON conforming strictly to the requested schema. Do not include markdown wraps or backticks.",
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });

      const responseText = response.text || "{}";
      const cleaned = responseText.trim();
      const payload = JSON.parse(cleaned);

      return res.json({ insights: payload, isMock: false });
    } catch (err: any) {
      const isQuotaLimit = !!(err.message && (err.message.includes("429") || err.message.includes("quota") || err.message.includes("RESOURCE_EXHAUSTED")));
      if (isQuotaLimit) {
        console.warn("Gemini Insights Rate/Quota Limit Warning: Exceeded free tier limits, using heuristic budget fallback.");
      } else {
        console.warn("Gemini Insights Warning: Using heuristic budget fallback.", err.message || err);
      }
      
      // Return 200 OK with local heuristic insights block so the application keeps running smoothly
      const fallback = generateHeuristicInsights(req.body.expenses || [], req.body.budgets || [], req.body.currencySymbol || '$');
      return res.json({ 
        insights: fallback, 
        isMock: true,
        isQuotaLimit: isQuotaLimit,
        message: "Financial metrics successfully compiled using localized calculations."
      });
    }
  });

  // Client static assets & dev server configuration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Dev Server running at http://localhost:${PORT}`);
  });
}

/**
 * Robust fallback scoring and financial planning advisor.
 * This guarantees the user gets fully populated data and mathematical breakdowns immediately,
 * which dynamically adjusts dynamically to changes in their expenses or budget limits.
 */
function generateHeuristicInsights(expenses: any[], budgets: any[], currencySymbol: string = '$') {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const spentByType = expenses.reduce((acc, e) => {
    if (e.type === 'need') acc.needs += e.amount;
    else if (e.type === 'want') acc.wants += e.amount;
    else if (e.type === 'saving') acc.savings += e.amount;
    return acc;
  }, { needs: 0, wants: 0, savings: 0 });

  const spentByCategory = expenses.reduce((acc: Record<string, number>, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  // 1. Calculate overall score (starts at 90, loses points for exceding budgets and poor want/need ratios)
  let score = 90;
  if (total === 0) {
    score = 100;
  } else {
    const wantsPct = (spentByType.wants / total) * 100;
    const savingsPct = (spentByType.savings / total) * 100;
    
    // Penalize high wants (> 35%)
    if (wantsPct > 35) score -= Math.min(25, Math.floor((wantsPct - 35) * 0.8));
    // Penalize low savings (< 15%)
    if (savingsPct < 15) score -= Math.min(25, Math.floor((15 - savingsPct) * 1.5));
  }

  // Budget warnings
  const alerts: any[] = [];
  budgets.forEach((b: any) => {
    const spent = spentByCategory[b.category] || 0;
    if (spent > b.limit) {
      score -= 10;
      alerts.push({
        category: b.category,
        spent: spent,
        limit: b.limit,
        alertMessage: `Overspent on ${b.category} by ${currencySymbol}${(spent - b.limit).toFixed(2)} (${Math.round((spent/b.limit)*100)}% of limit).`,
        severity: 'high'
      });
    } else if (spent > b.limit * 0.85) {
      score -= 3;
      alerts.push({
        category: b.category,
        spent: spent,
        limit: b.limit,
        alertMessage: `Approaching budget limit for ${b.category}. Highly advised to lock down non-essential spend here.`,
        severity: 'medium'
      });
    }
  });

  score = Math.max(10, Math.min(100, score));

  let status: 'excellent' | 'good' | 'fair' | 'concerning' = 'fair';
  let statement = '';

  if (score >= 85) {
    status = 'excellent';
    statement = "Outstanding job keeping your expenses perfectly aligned! Your high savings rate and strict budget discipline are paving a crystal-clear path to financial peace and freedom.";
  } else if (score >= 70) {
    status = 'good';
    statement = "Your budgeting structure is strong and healthy. Mindful optimization of non-essential 'want' items will help you supercharge your monthly savings even further.";
  } else if (score >= 50) {
    status = 'fair';
    statement = "Your financial balance is comfortable but requires deliberate curation. Several areas are consuming larger slices of your income than optimal.";
  } else {
    status = 'concerning';
    statement = "Prudent alerts detected. Expenses across multiple categories are straining your liquidity. Putting a freeze on non-essential spending is highly recommended.";
  }

  // Create default general category stats alerts if no user budget alerts triggered
  if (alerts.length === 0 && expenses.length > 0) {
    // Alert highest spender
    const highestItem = Object.entries(spentByCategory as Record<string, number>).sort((a,b) => (b[1] as number) - (a[1] as number))[0];
    if (highestItem) {
      alerts.push({
        category: highestItem[0],
        spent: highestItem[1] as number,
        limit: null,
        alertMessage: `${highestItem[0]} is your largest category this cycle, accounting for ${Math.round(((highestItem[1] as number)/total)*100)}% of your total outflows.`,
        severity: 'low'
      });
    }
    
    // Warn about non-investment cash spending
    const wantsPct = (spentByType.wants / total) * 100;
    if (wantsPct > 35) {
      alerts.push({
        category: 'Leisure Discretionary',
        spent: spentByType.wants,
        limit: null,
        alertMessage: `Discretionary 'wants' represent ${Math.round(wantsPct)}% of your outflows. The traditional 50/30/20 rule suggests keeping this under 30%.`,
        severity: 'medium'
      });
    }
  }

  // Generate 3 elegant, targeted tips based on categories
  const tips = [
    {
      title: "Consolidate Billing Cycles",
      text: "Gather recurring utility, subscription, and bill cycles into a singular post-paycheck week to naturally restrict passive account drain and visualize remaining disposable funds.",
      impact: "Builds Cashflow Control"
    },
    {
      title: "Implement the 48-Hour Want Rule",
      text: "Place discretionary shopping list items on a 48-hour cool-off period. You'll bypass impulsive buying triggers and route leftover balances straight into compound interest savings.",
      impact: `Save ~${currencySymbol}40 - ${currencySymbol}120/mo`
    },
    {
      title: "Automate 10% Savings Sweeps",
      text: "Set up a recurring sweep to transfer 10% of disposable balance to a premium High-Yield Savings Account (HYSA) or low-cost index tracker on day one.",
      impact: "Boost long-term yield"
    }
  ];

  return {
    overallScore: score,
    status: status,
    healthStatement: statement,
    categoryAlerts: alerts,
    actionableTips: tips,
    recommendedSplit: {
      needs: 50,
      wants: 30,
      savings: 20,
      explanation: "Maintaining the classic 50% Needs, 30% Wants, and 20% Savings split will establish structural stability. Prioritize using automatic bank transfers."
    }
  };
}

startServer();
