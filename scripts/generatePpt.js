import pptxgen from "pptxgenjs";

const pptx = new pptxgen();
pptx.layout = "LAYOUT_16x9";

// Custom Widescreen (13.33 x 7.5 inches)
pptx.defineLayout({ name: "WIDESCREEN_16x9", width: 13.33, height: 7.5 });
pptx.layout = "WIDESCREEN_16x9";

// Vibrant Premium color constants (Hex codes)
const COLOR_BG = "0A0E17";        // slate-950 (Midnight Black)
const COLOR_CARD = "0F172A";      // slate-900 (Dark Slate Card)
const COLOR_CARD_HIGHLIGHT = "1E1B4B"; // indigo-950 (Dark Indigo Card)
const COLOR_TEXT_LIGHT = "FFFFFF"; // Pure White for maximum legibility
const COLOR_TEXT_MUTED = "E2E8F0"; // slate-200 (Bright Light Gray)
const COLOR_TEXT_DARK = "94A3B8";  // slate-400 (Slate Gray)
const COLOR_CYAN = "00F0FF";       // Neon Cyan
const COLOR_INDIGO = "818CF8";     // Violet Indigo
const COLOR_ROSE = "FF1744";       // Hot Rose
const COLOR_GREEN = "00E676";      // Neon Green
const COLOR_PURPLE = "D500F9";     // Neon Purple
const COLOR_AMBER = "FFEA00";      // Neon Yellow/Amber

// Font settings
const FONT_TITLE = "Segoe UI";
const FONT_BODY = "Calibri";
const FONT_MONO = "Courier New";

// Helper function to add slide headers matching React design
function addSlideHeader(slide, category, title) {
  // Category Tracker Badges
  slide.addText(category.toUpperCase(), {
    x: 0.8,
    y: 0.4,
    w: 10.0,
    h: 0.3,
    fontSize: 10.5,
    color: category === "The Critical Gap" || category === "The Problem" ? COLOR_ROSE : (category === "System Flow" || category === "The Horizon" ? COLOR_INDIGO : COLOR_CYAN),
    fontName: FONT_MONO,
    bold: true,
    characterSpacing: 2
  });

  // Main Slide Title
  slide.addText(title, {
    x: 0.8,
    y: 0.65,
    w: 11.0,
    h: 0.6,
    fontSize: 32, // Enlarge title for visibility
    color: COLOR_TEXT_LIGHT,
    fontName: FONT_TITLE,
    bold: true
  });

  // Thin separator line
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8,
    y: 1.3,
    w: 11.7,
    h: 0.03,
    fill: { color: "1E293B" },
    line: { color: "1E293B", width: 0 }
  });
}

// ==========================================================
// SLIDE 1: TITLE, TEAM & PROBLEM (Combined & Colorful)
// ==========================================================
let slide1 = pptx.addSlide();
slide1.background = { color: COLOR_BG };

// Left-side pitch details
slide1.addText("MaintainProof", {
  x: 0.8,
  y: 0.8,
  w: 7.0,
  h: 0.7,
  fontSize: 52, // Enlarge Project Title
  color: COLOR_CYAN, // Change title color to Cyan for branding pop
  fontName: FONT_TITLE,
  bold: true
});

slide1.addText("TEAM DECENTERED AGENTS  |  TRACK: BLACK-BOX PROTOCOL STAGE 01", {
  x: 0.8,
  y: 1.55,
  w: 7.0,
  h: 0.3,
  fontSize: 10.5,
  color: COLOR_INDIGO,
  fontName: FONT_MONO,
  bold: true,
  characterSpacing: 1
});

// Presenter/Team members list
slide1.addText("Team Members: Alice (AI), Bob (Smart Contracts), Charlie (Bridge/Oracle), Dave (Frontend)", {
  x: 0.8,
  y: 1.9,
  w: 7.0,
  h: 0.3,
  fontSize: 11,
  color: COLOR_TEXT_LIGHT,
  fontName: FONT_BODY,
  bold: true
});

slide1.addText("We solve the exact problem this hackathon series is built to fight — the 98% hackathon abandonment rate.", {
  x: 0.8,
  y: 2.35,
  w: 6.8,
  h: 1.1,
  fontSize: 20, // Increase font size
  color: COLOR_TEXT_LIGHT,
  fontName: FONT_TITLE,
  italic: true,
  lineSpacing: 26
});

slide1.addText("THE PROBLEM STATEMENT", {
  x: 0.8,
  y: 3.65,
  w: 7.0,
  h: 0.25,
  fontSize: 10,
  color: COLOR_ROSE,
  fontName: FONT_MONO,
  bold: true
});

slide1.addText("Grant programs, DAOs, and VCs release bounty/grant funds on a promise, with no reliable way to verify a funded project is still being worked on. An estimated 98% of hackathon projects go dormant within days of the closing ceremony — money and code, wasted.", {
  x: 0.8,
  y: 3.95,
  w: 6.8,
  h: 1.8,
  fontSize: 13.5, // Enlarge body text for high readability
  color: COLOR_TEXT_MUTED,
  fontName: FONT_BODY,
  lineSpacing: 20
});

// Right-side 98% Card (High contrast glowing card)
slide1.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 8.2,
  y: 1.2,
  w: 4.3,
  h: 4.8,
  fill: { color: COLOR_CARD },
  line: { color: COLOR_CYAN, width: 3 }, // Thicker border
  rectRadius: 0.05
});

slide1.addText("98%", {
  x: 8.2,
  y: 1.7,
  w: 4.3,
  h: 1.0,
  align: "center",
  fontName: FONT_MONO,
  fontSize: 80, // Enlarge stat callout
  color: COLOR_CYAN,
  bold: true
});

slide1.addText("ABANDONMENT RATE", {
  x: 8.2,
  y: 2.9,
  w: 4.3,
  h: 0.3,
  align: "center",
  fontSize: 12,
  color: COLOR_TEXT_LIGHT,
  fontName: FONT_TITLE,
  bold: true,
  characterSpacing: 1
});

slide1.addText("of hackathon builds are abandoned immediately after presentation. High-value grants and bounty capital go directly into dormant repositories.", {
  x: 8.5,
  y: 3.4,
  w: 3.7,
  h: 2.0,
  align: "center",
  fontSize: 13, // Enlarge description font size
  color: COLOR_TEXT_MUTED,
  fontName: FONT_BODY,
  lineSpacing: 18
});


// ==========================================================
// SLIDE 2: SOLUTION - WHAT THE AGENT CHECKS (Vibrant Grid)
// ==========================================================
let slide2 = pptx.addSlide();
slide2.background = { color: COLOR_BG };
addSlideHeader(slide2, "The Solution", "AI agent scores real activity ➜ escrow released only if verified alive");

const solutionFactors = [
  "1. Code Quality",
  "2. Documentation Updates",
  "3. Feature Progress",
  "4. Commit Authenticity"
];
const solutionDescs = [
  "Evaluates meaningful diffs vs. trivial/whitespace-only changes, complexity of changes, and verifies logic changes rather than comment tweaks.",
  "Tracks changes in README, inline comments, and doc files alongside code. Real projects document architecture changes as they build.",
  "Measures file spread across the repository, new modules/functions added, and verifies forward progression vs. repeating tweaks to identical lines.",
  "Analyzes message quality/specificity and commit timing patterns to filter out spam, automated bot cycles, or cron-generated padding."
];
const solutionIcons = ["💻", "📝", "📈", "🔍"];
const solutionBorders = [COLOR_CYAN, COLOR_PURPLE, COLOR_GREEN, COLOR_AMBER];
const solutionFills = ["081C26", "170D29", "061D15", "1F1A0B"]; // Color-tinted card backgrounds

for (let i = 0; i < 4; i++) {
  let col = i % 2;
  let row = Math.floor(i / 2);
  let xOffset = 0.8 + col * 6.0;
  let yOffset = 1.7 + row * 2.1;

  slide2.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: xOffset,
    y: yOffset,
    w: 5.7,
    h: 1.9,
    fill: { color: solutionFills[i] },
    line: { color: solutionBorders[i], width: 2 }, // Vivid colored borders
    rectRadius: 0.04
  });

  // Icon block
  slide2.addText(solutionIcons[i], {
    x: xOffset + 0.15,
    y: yOffset + 0.15,
    w: 0.6,
    h: 0.6,
    fontSize: 26,
    align: "center"
  });

  // Title
  slide2.addText(solutionFactors[i], {
    x: xOffset + 0.85,
    y: yOffset + 0.2,
    w: 4.6,
    h: 0.35,
    fontSize: 15, // Larger font
    color: solutionBorders[i], // Color-coded titles
    fontName: FONT_TITLE,
    bold: true
  });

  // Description
  slide2.addText(solutionDescs[i], {
    x: xOffset + 0.85,
    y: yOffset + 0.6,
    w: 4.6,
    h: 1.2,
    fontSize: 13, // High-contrast size 13
    color: COLOR_TEXT_LIGHT, // Absolute white
    fontName: FONT_BODY,
    lineSpacing: 17
  });
}

// Bottom Weight Callout Box
slide2.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 6.1,
  w: 11.7,
  h: 0.8,
  fill: { color: COLOR_CARD_HIGHLIGHT },
  line: { color: COLOR_INDIGO, width: 2 },
  rectRadius: 0.04
});
slide2.addText("👉 Each factor is independently weighted and capped, then combined into a single Authenticity Score (0-100) submitted on-chain by the oracle.", {
  x: 1.0,
  y: 6.2,
  w: 11.3,
  h: 0.6,
  fontSize: 13, // Highly visible text
  color: COLOR_CYAN,
  fontName: FONT_BODY,
  bold: true,
  align: "center",
  valign: "middle"
});


// ==========================================================
// SLIDE 3: TECHNICAL ARCHITECTURE (Vibrant Nodes)
// ==========================================================
let slide3 = pptx.addSlide();
slide3.background = { color: COLOR_BG };
addSlideHeader(slide3, "System Flow", "Technical Architecture Diagram");

// Flow container (left side)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 1.6,
  w: 8.6,
  h: 5.0,
  fill: { color: "090D1A" },
  line: { color: "1E293B", width: 1.5 },
  rectRadius: 0.04
});

const boxY = 3.7;
const boxH = 0.8;

// Box 1 (GitHub API - Cyan Tint)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 1.1, y: boxY, w: 1.4, h: boxH,
  fill: { color: "081C26" },
  line: { color: COLOR_CYAN, width: 2 },
  rectRadius: 0.08
});
slide3.addText("GitHub API", {
  x: 1.1, y: boxY + 0.1, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("Pulls diffs & stats", {
  x: 1.1, y: boxY + 0.4, w: 1.4, h: 0.3,
  fontSize: 8.5, color: COLOR_TEXT_MUTED, align: "center", fontName: FONT_BODY
});

// Arrow 1
slide3.addShape(pptx.shapes.RIGHT_ARROW, {
  x: 2.55, y: 4.02, w: 0.3, h: 0.16,
  fill: { color: COLOR_CYAN },
  line: { color: COLOR_CYAN, width: 0 }
});

// Box 2 (AI Scoring Agent - Purple Tint)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 2.9, y: boxY, w: 1.4, h: boxH,
  fill: { color: "170D29" },
  line: { color: COLOR_PURPLE, width: 2 },
  rectRadius: 0.08
});
slide3.addText("AI Scoring Agent", {
  x: 2.9, y: boxY + 0.1, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("Scores diff quality 0-100", {
  x: 2.9, y: boxY + 0.4, w: 1.4, h: 0.3,
  fontSize: 8, color: COLOR_TEXT_MUTED, align: "center", fontName: FONT_BODY
});

// Arrow 2
slide3.addShape(pptx.shapes.RIGHT_ARROW, {
  x: 4.35, y: 4.02, w: 0.3, h: 0.16,
  fill: { color: COLOR_PURPLE },
  line: { color: COLOR_PURPLE, width: 0 }
});

// Box 3 (Oracle Bridge - Amber Tint)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 4.7, y: boxY, w: 1.4, h: boxH,
  fill: { color: "1F1A0B" },
  line: { color: COLOR_AMBER, width: 2 },
  rectRadius: 0.08
});
slide3.addText("Oracle Bridge", {
  x: 4.7, y: boxY + 0.1, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("Signs payload with key", {
  x: 4.7, y: boxY + 0.4, w: 1.4, h: 0.3,
  fontSize: 8.5, color: COLOR_TEXT_MUTED, align: "center", fontName: FONT_BODY
});

// Arrow 3
slide3.addShape(pptx.shapes.RIGHT_ARROW, {
  x: 6.15, y: 4.02, w: 0.3, h: 0.16,
  fill: { color: COLOR_AMBER },
  line: { color: COLOR_AMBER, width: 0 }
});

// Box 4 (Escrow Contract - Indigo Tint)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 6.5, y: boxY, w: 1.4, h: boxH,
  fill: { color: COLOR_CARD_HIGHLIGHT },
  line: { color: COLOR_INDIGO, width: 2 },
  rectRadius: 0.08
});
slide3.addText("Escrow Contract", {
  x: 6.5, y: boxY + 0.1, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("submitCheckpoint()", {
  x: 6.5, y: boxY + 0.4, w: 1.4, h: 0.3,
  fontSize: 8, color: COLOR_INDIGO, align: "center", fontName: FONT_BODY, bold: true
});

// Branch lines YES/NO
// YES line
slide3.addShape(pptx.shapes.LINE, {
  x: 7.9, y: 4.1, w: 0.4, h: -1.5,
  line: { color: COLOR_GREEN, width: 3.5 } // Thicker branch lines
});
slide3.addText("Score >= 60", {
  x: 7.55, y: 2.8, w: 0.85, h: 0.25,
  fontSize: 8.5, color: COLOR_GREEN, bold: true, fontName: FONT_MONO
});

// NO line
slide3.addShape(pptx.shapes.LINE, {
  x: 7.9, y: 4.1, w: 0.4, h: 1.1,
  line: { color: COLOR_ROSE, width: 3.5 }
});
slide3.addText("Score < 60", {
  x: 7.55, y: 4.6, w: 0.85, h: 0.25,
  fontSize: 8.5, color: COLOR_ROSE, bold: true, fontName: FONT_MONO
});

// Box 5 (Wallet Payout - Solid Emerald Green)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 8.3, y: 2.2, w: 1.4, h: boxH,
  fill: { color: "064E3B" },
  line: { color: COLOR_GREEN, width: 2.5 },
  rectRadius: 0.08
});
slide3.addText("Wallet Payout", {
  x: 8.3, y: 2.3, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("Releases 25% tranche", {
  x: 8.3, y: 2.6, w: 1.4, h: 0.3,
  fontSize: 8.5, color: "A7F3D0", align: "center", fontName: FONT_BODY, bold: true
});

// Box 6 (Lock Escrow - Solid Crimson Red)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 8.3, y: 4.8, w: 1.4, h: boxH,
  fill: { color: "4C0519" },
  line: { color: COLOR_ROSE, width: 2.5 },
  rectRadius: 0.08
});
slide3.addText("Lock Escrow", {
  x: 8.3, y: 4.9, w: 1.4, h: 0.3,
  fontSize: 11, color: COLOR_TEXT_LIGHT, bold: true, align: "center", fontName: FONT_TITLE
});
slide3.addText("Funds stay. Miss count++", {
  x: 8.3, y: 5.2, w: 1.4, h: 0.3,
  fontSize: 8, color: "FECDD3", align: "center", fontName: FONT_BODY, bold: true
});

// Callout Box (right side - Glowing border)
slide3.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 9.6,
  y: 1.6,
  w: 2.9,
  h: 5.0,
  fill: { color: COLOR_CARD },
  line: { color: COLOR_CYAN, width: 2 },
  rectRadius: 0.04
});

slide3.addText("🛡️ Why It Can't Be Gamed", {
  x: 9.8,
  y: 1.9,
  w: 2.5,
  h: 0.4,
  fontSize: 15,
  color: COLOR_CYAN,
  fontName: FONT_TITLE,
  bold: true
});

slide3.addText("Each factor (LOC changes, file touched counts, docs, and commit quality metrics) is capped and evaluated independently. Spamming commit counts or padding single indicators barely moves the overall grade, protecting the pool.", {
  x: 9.8,
  y: 2.5,
  w: 2.5,
  h: 3.8,
  fontSize: 13, // Enlarge body text for high readability
  color: COLOR_TEXT_MUTED,
  fontName: FONT_BODY,
  lineSpacing: 18
});


// ==========================================================
// SLIDE 4: TECH STACK (Color coded layers)
// ==========================================================
let slide4 = pptx.addSlide();
slide4.background = { color: COLOR_BG };
addSlideHeader(slide4, "Technology Stack", "Integration Map & Framework Stack");

const stackLayers = ["AI Layer", "Blockchain Layer", "Bridge Script", "Frontend UI"];
const stackTitle = ["LLM Commit Evaluator", "Solidity Escrow Contract", "Ethers.js Signing Client", "React Presenter Dashboard"];
const stackDescs = [
  "LLM prompt evaluator evaluating commit message descriptiveness and filtering patch contents for redundant formatting/braces.",
  "Deployed on Sepolia Testnet. Utilizes OpenZeppelin's cryptographically secure signature recover utility and reentrancy protections.",
  "Signs the score payload with the oracle's local hot wallet and executes the on-chain submit checkpoint call.",
  "GitHub API pulls raw activity data, which is parsed and output live in the interactive presenter dashboard."
];
const stackFiles = ["githubAnalyzer.js", "MaintainProofEscrow.sol", "oracleBridge.js", "src/App.jsx"];
const stackBorders = [COLOR_CYAN, COLOR_INDIGO, COLOR_PURPLE, COLOR_GREEN];

for (let i = 0; i < 4; i++) {
  let xOffset = 0.8 + i * 2.95;
  
  slide4.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: xOffset,
    y: 1.8,
    w: 2.8,
    h: 4.9,
    fill: { color: COLOR_CARD },
    line: { color: stackBorders[i], width: 2 }, // Highlight borders with layer colors
    rectRadius: 0.04
  });

  slide4.addText(stackLayers[i], {
    x: xOffset + 0.2,
    y: 2.0,
    w: 2.4,
    h: 0.3,
    fontSize: 10,
    color: stackBorders[i],
    fontName: FONT_MONO,
    bold: true
  });

  slide4.addText(stackTitle[i], {
    x: xOffset + 0.2,
    y: 2.3,
    w: 2.4,
    h: 0.5,
    fontSize: 14,
    color: COLOR_TEXT_LIGHT,
    fontName: FONT_TITLE,
    bold: true
  });

  slide4.addText(stackDescs[i], {
    x: xOffset + 0.2,
    y: 2.9,
    w: 2.4,
    h: 2.7,
    fontSize: 13, // High legibility size 13
    color: COLOR_TEXT_MUTED,
    fontName: FONT_BODY,
    lineSpacing: 16
  });

  slide4.addText("Mapped to: " + stackFiles[i], {
    x: xOffset + 0.2,
    y: 6.2,
    w: 2.4,
    h: 0.3,
    fontSize: 9.5,
    color: COLOR_TEXT_DARK,
    fontName: FONT_MONO
  });
}


// ==========================================================
// SLIDE 5: ROADMAP (Vibrant Stages)
// ==========================================================
let slide5 = pptx.addSlide();
slide5.background = { color: COLOR_BG };
addSlideHeader(slide5, "The Horizon", "Roadmap: To General-Purpose Grant Protocol");

const stages = ["Stage 01", "Stage 02-03", "Stage 04", "Stage 05"];
const stageSub = ["Working Prototype (Current)", "Reputation NFTs & Multi-Repo", "Plug-and-Play Public API", "Singularity Protocol (Fully Autonomous)"];
const stageDescs = [
  "GitHub REST scraping agent, secp256k1 oracle signing bridge, state-machine Solidity contract, and interactive pitch dashboard.",
  "Minting soulbound reputation NFTs for verified builders; tracking complex multi-repository projects and multi-grantor funding pools.",
  "A general-purpose grant-verification protocol. Any DAO, VC, or hackathon organizer can instantiate their own custom verification rules and bounty pools.",
  "Cross-chain multi-collateral payouts, agent-governed arbitration for disputed checkpoints, and automated capital allocation algorithms."
];
const stageColors = [COLOR_INDIGO, COLOR_CYAN, COLOR_PURPLE, COLOR_GREEN];

// Vertical connector line
slide5.addShape(pptx.shapes.RECTANGLE, {
  x: 1.18,
  y: 2.0,
  w: 0.04,
  h: 4.2,
  fill: { color: COLOR_INDIGO },
  line: { color: COLOR_INDIGO, width: 0 }
});

for (let i = 0; i < 4; i++) {
  let yOffset = 1.8 + i * 1.3;
  
  // Stage Bubble Circle (Highly colorful)
  slide5.addShape(pptx.shapes.OVAL, {
    x: 0.8,
    y: yOffset + 0.05,
    w: 0.8,
    h: 0.8,
    fill: { color: stageColors[i] },
    line: { color: COLOR_TEXT_LIGHT, width: 1.5 }
  });

  slide5.addText((i + 1).toString(), {
    x: 0.8,
    y: yOffset + 0.2,
    w: 0.8,
    h: 0.5,
    align: "center",
    fontSize: 14,
    color: i === 1 || i === 3 || i === 2 ? "000000" : COLOR_TEXT_LIGHT, // Black text on light backgrounds
    fontName: FONT_TITLE,
    bold: true
  });

  // Stage Headers
  slide5.addText(stages[i] + ": " + stageSub[i], {
    x: 1.8,
    y: yOffset,
    w: 10.0,
    h: 0.35,
    fontSize: 15.5, // Enlarge headers
    color: stageColors[i], // Color-coded titles
    fontName: FONT_TITLE,
    bold: true
  });

  // Stage Descriptions
  slide5.addText(stageDescs[i], {
    x: 1.8,
    y: yOffset + 0.35,
    w: 10.5,
    h: 0.8,
    fontSize: 13.5, // Enlarge description for readability
    color: COLOR_TEXT_LIGHT, // High contrast white
    fontName: FONT_BODY,
    lineSpacing: 16
  });
}


// ==========================================================
// SLIDE 6: IMPACT: WHO THIS IS FOR (Colorful Closing)
// ==========================================================
let slide6 = pptx.addSlide();
slide6.background = { color: COLOR_BG };
addSlideHeader(slide6, "The Impact", "Beyond This Hackathon — Infrastructure anyone funding builders can use");

const impactTitles = ["🏆 Hackathons", "🗳️ DAOs", "💼 VCs & Grants", "🎓 Universities", "🌐 Open Source"];
const impactDescs = [
  "Verify sponsor prize money funds projects that actually continue development post-ceremony.",
  "Automate grant milestone verification without manual review and voter administration overhead.",
  "De-risk early-stage funding with continuous, tamper-proof proof of work and automatic payouts.",
  "Verify student thesis and project progression tied to funded academic research grants.",
  "Fund core maintainers transparently, directly tied to real, verifiable github contributions."
];
const impactBorders = [COLOR_CYAN, COLOR_INDIGO, COLOR_GREEN, COLOR_PURPLE, COLOR_AMBER];

// 5 Columns
for (let i = 0; i < 5; i++) {
  let xOffset = 0.8 + i * 2.4;
  
  slide6.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: xOffset,
    y: 1.8,
    w: 2.1,
    h: 4.1,
    fill: { color: COLOR_CARD },
    line: { color: impactBorders[i], width: 2 }, // Multi-colored card borders
    rectRadius: 0.04
  });

  slide6.addText(impactTitles[i], {
    x: xOffset + 0.1,
    y: 2.0,
    w: 1.9,
    h: 0.4,
    fontSize: 12.5,
    color: impactBorders[i], // Match color-code
    fontName: FONT_TITLE,
    bold: true,
    align: "center"
  });

  slide6.addText(impactDescs[i], {
    x: xOffset + 0.1,
    y: 2.5,
    w: 1.9,
    h: 3.2,
    fontSize: 12.5, // Enlarge for high visibility
    color: COLOR_TEXT_LIGHT, // Absolute white
    fontName: FONT_BODY,
    lineSpacing: 15,
    align: "center"
  });
}

// Closing visual quote/callout at the bottom
slide6.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
  x: 0.8,
  y: 6.2,
  w: 11.7,
  h: 0.6,
  fill: { color: COLOR_CARD_HIGHLIGHT },
  line: { color: COLOR_CYAN, width: 2 },
  rectRadius: 0.04
});
slide6.addText("MaintainProof turns \"trust me\" into \"verify me.\"", {
  x: 0.8,
  y: 6.2,
  w: 11.7,
  h: 0.6,
  fontSize: 15.5, // Enlarged bold punchline
  color: COLOR_TEXT_LIGHT,
  fontName: FONT_TITLE,
  bold: true,
  align: "center",
  valign: "middle"
});

// SAVE FILE
pptx.writeFile({ fileName: "MaintainProof_Pitch_Deck_v7.pptx" })
  .then(fileName => {
    console.log(`==================================================`);
    console.log(`🎉 SUCCESS! Pitch deck generated at:`);
    console.log(`📁 ${fileName}`);
    console.log(`==================================================`);
  })
  .catch(err => {
    console.error("❌ Error generating presentation:", err);
  });
