import React, { useState, useEffect } from "react";

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return <div style={{ padding: 20, background: "#1c2416", minHeight: "100vh" }}>
        <p style={{ color: "#e08020", fontWeight: 800, fontSize: 16, marginBottom: 8 }}>⚠️ App crashed — here's why:</p>
        <p style={{ color: "#80b840", fontSize: 13, marginBottom: 8, fontFamily: "monospace" }}>{this.state.error.message}</p>
        <pre style={{ color: "#7a9060", fontSize: 10, whiteSpace: "pre-wrap", background: "#141a10", padding: 12, borderRadius: 6, overflowX: "auto" }}>{this.state.error.stack}</pre>
        <button onClick={() => this.setState({ error: null })} style={{ marginTop: 12, padding: "8px 16px", borderRadius: 6, border: "none", background: "#80b840", color: "#141a10", fontWeight: 800, cursor: "pointer" }}>Try Again</button>
      </div>;
    }
    return this.props.children;
  }
}


const SHEET_URL = "https://script.google.com/macros/s/AKfycbyNN8pptgKlleXOY1q8nEjKFU6-4JYqPKI4IlLgdNN5WMvTDKauwuKNp0x8p0kDAGU7Jg/exec";

const C = {
  bg: "#141a10", surface: "#1c2416", card: "#222d1a", border: "#2e3d22",
  accent: "#80b840", gold: "#d4a030", text: "#eef2e8", muted: "#7a9060",
  faint: "#2a3820", danger: "#c0392b", warn: "#e08020", success: "#3aaa50",
  purple: "#7b68ee", teal: "#2a9d8f", hot: "#ff4757", warm: "#ffa502", cold: "#747d8c",
};

const STAGES = [
  { id: "new",          label: "New Lead",             color: C.muted },
  { id: "visit",        label: "Site Visit Scheduled", color: C.gold },
  { id: "design",       label: "Design In Progress",   color: C.purple },
  { id: "quote_needed", label: "Quote Needed",         color: "#f39c12" },
  { id: "quoted",       label: "Quote Sent",           color: C.accent },
  { id: "followup",     label: "Following Up",         color: C.warn },
  { id: "nurture",      label: "Nurture",              color: C.teal },
  { id: "closed_w",     label: "Closed – Won",         color: C.success },
  { id: "closed_l",     label: "Closed – Lost",        color: C.danger },
];

const QUOTE_STATUS = [
  { id: "first",          label: "First Quote Sent",        color: C.accent },
  { id: "revised_higher", label: "Revised — Higher Ticket", color: C.warn },
  { id: "revised_lower",  label: "Revised — Lower Ticket",  color: C.gold },
  { id: "final",          label: "Final Quote",             color: C.success },
];

const LEAD_QUALITY = [
  { id: "hot",     label: "🔥 Hot",     color: C.hot },
  { id: "warm",    label: "🌤 Warm",    color: C.warm },
  { id: "cold",    label: "❄️ Cold",    color: C.cold },
  { id: "unknown", label: "❓ Unknown", color: C.muted },
];

const HOW_CONTACTED = [
  { id: "called_in",     label: "Called In",          icon: "📞" },
  { id: "website_form",  label: "Website Form",       icon: "🌐" },
  { id: "text",          label: "Texted Us",          icon: "💬" },
  { id: "email",         label: "Email",              icon: "📧" },
  { id: "jobber",        label: "Jobber Request",     icon: "📋" },
  { id: "referral_call", label: "Referral Called In", icon: "🤝" },
];

const HOW_FOUND = [
  { id: "referral",     label: "Referral – Past Customer",         quality: "hot",  detail: true,  detailLabel: "Who referred them?" },
  { id: "google",       label: "Google Search",                    quality: "warm", detail: false },
  { id: "google_maps",  label: "Google Maps",                      quality: "warm", detail: false },
  { id: "facebook_ad",  label: "Facebook Ad",                      quality: "cold", detail: false },
  { id: "facebook_org", label: "Facebook Organic",                 quality: "cold", detail: false },
  { id: "instagram",    label: "Instagram",                        quality: "cold", detail: false },
  { id: "website",      label: "Website Lead",                     quality: "warm", detail: false },
  { id: "yard_sign",    label: "Yard Sign",                        quality: "warm", detail: false },
  { id: "truck",        label: "Truck / Vehicle",                  quality: "warm", detail: false },
  { id: "neighbor",     label: "Neighbor's Project",               quality: "hot",  detail: true,  detailLabel: "Neighbor's address or name?" },
  { id: "chamber",      label: "Chamber of Commerce",              quality: "warm", detail: false },
  { id: "manufacturer", label: "Manufacturer Recommendation",      quality: "hot",  detail: true,  detailLabel: "Which manufacturer? (Cambridge, Nicolock, Techo-Bloc, other)" },
  { id: "driving_by",   label: "Just Driving By / Local Branding", quality: "warm", detail: false },
  { id: "other",        label: "Other",                            quality: "unknown", detail: true, detailLabel: "Explain" },
];

const SERVICES = [
  { id: "hardscape",    label: "Hardscape",            icon: "🧱", minBudget: 10000, desc: "Patio, walls, walkways, steps, driveways",
    questions: ["What type — patio, retaining wall, walkway, steps?","Rough size — small intimate space or large entertaining area?","Any add-ons — fire pit, outdoor kitchen, walls, steps?"],
    pricing: { type: "sqft",
      sizes: [{id:"small",label:"Small",sub:"150–300 sqft",lo:150,hi:300},{id:"medium",label:"Medium",sub:"300–600 sqft",lo:300,hi:600},{id:"large",label:"Large",sub:"600+ sqft",lo:600,hi:900}],
      priceLo:28, priceHi:35,
      addons: [
        {id:"firepit",    label:"Fire Pit",                      lo:2000,  hi:3000,  icon:"🔥"},
        {id:"fireplace",  label:"Fireplace",                     lo:7000,  hi:12000, icon:"🔥"},
        {id:"wall_sm",    label:"Sitting Wall (small)",          lo:3000,  hi:5000,  icon:"🧱"},
        {id:"wall_md",    label:"Sitting / Retaining Wall (med)",lo:5000,  hi:10000, icon:"🧱"},
        {id:"wall_lg",    label:"Retaining Wall System (large)", lo:10000, hi:20000, icon:"🧱"},
        {id:"kitchen_sm", label:"Outdoor Kitchen (small)",       lo:8000,  hi:12000, icon:"🍳"},
        {id:"kitchen_md", label:"Outdoor Kitchen (medium)",      lo:15000, hi:25000, icon:"🍳"},
        {id:"kitchen_lg", label:"Outdoor Kitchen (large)",       lo:30000, hi:45000, icon:"🍳"},
        {id:"lighting",   label:"Landscape Lighting",            lo:2000,  hi:8000,  icon:"💡"},
        {id:"plants",     label:"Plant / Landscape Install",     lo:2000,  hi:15000, icon:"🌿"},
      ]}, designFee:true },
  { id:"drainage",   label:"Drainage",           icon:"💧", minBudget:1000,  desc:"French drains, grading, erosion control",
    questions:["Where is water pooling?","Spot fix or full yard solution?","Any erosion or flooding?"],
    pricing:{type:"tiers",tiers:[{label:"Small / Spot Fix",lo:1000,hi:3000},{label:"Medium / Yard-wide",lo:3000,hi:8000},{label:"Large / Full System",lo:8000,hi:20000}]}, designFee:false },
  { id:"landscape",  label:"Landscape / Plants", icon:"🌿", minBudget:1500,  desc:"Planting beds, shrubs, trees, mulch",
    questions:["New beds or refreshing existing?","Plant preferences?","How large is the area?"],
    pricing:{type:"tiers",tiers:[{label:"Small / Single Bed",lo:1500,hi:5000},{label:"Medium / Several Beds",lo:5000,hi:15000},{label:"Large / Full Property",lo:15000,hi:40000}]}, designFee:true },
  { id:"sod",        label:"Sod",                icon:"🟩", minBudget:2000,  desc:"Sod installation, grading, prep",
    questions:["Rough square footage?","Need grading / topsoil?","Existing lawn to remove?"],
    pricing:{type:"tiers",tiers:[{label:"Small",lo:2000,hi:6000},{label:"Medium",lo:6000,hi:15000},{label:"Large",lo:15000,hi:30000}]}, designFee:false },
  { id:"pond",       label:"Ponds / Water Features", icon:"🏞️", minBudget:4000, desc:"Ponds, waterfalls, fountains, streams",
    questions:["Pond, pondless waterfall, or fountain?","Size — accent or large focal point?","Existing feature to remove?"],
    pricing:{type:"tiers",tiers:[{label:"Small Pond / Feature",lo:4000,hi:10000},{label:"Medium Pond",lo:10000,hi:20000},{label:"Good Residential Pond",lo:20000,hi:40000},{label:"Large Pond / Grand Waterfall",lo:40000,hi:100000}]}, designFee:true },
  { id:"irrigation", label:"Irrigation",          icon:"💦", minBudget:2000,  desc:"Sprinkler systems, drip, smart controllers",
    questions:["New or expanding existing?","Lawn, beds, or full property?","Smart controller?"],
    pricing:{type:"tiers",tiers:[{label:"Small / Single Zone",lo:2000,hi:7000},{label:"Medium / Multi-Zone",lo:7000,hi:15000},{label:"Large / Full Property",lo:15000,hi:35000}]}, designFee:false },
  { id:"lighting",   label:"Lighting",            icon:"💡", minBudget:2000,  desc:"Path lights, uplighting, accent, security",
    questions:["Accent / ambiance, security, or both?","Front yard, back yard, or full property?","Smart / app-controlled?"],
    pricing:{type:"tiers",tiers:[{label:"Small",lo:2000,hi:5000},{label:"Medium",lo:5000,hi:10000},{label:"Large",lo:10000,hi:25000}]}, designFee:false },
  { id:"design_only",label:"Design Only",         icon:"✏️", minBudget:300,   desc:"Hand drawing or 3D rendering",
    questions:["Design only or with install?","Hand drawing or 3D?","Scope — one area or full property?"],
    pricing:{type:"tiers",tiers:[{label:"Hand Drawing / Concept Sketch",lo:300,hi:700},{label:"3D Rendering",lo:500,hi:1500}]}, designFee:false },
];

const FOLLOW_UPS = [
  { id:"t1", label:"Touch 1", method:"Text or Email", timing:"1–2 days after quote",    scriptHint:"\"Hey [Name], just wanted to make sure you got the quote okay — any questions? Happy to walk through it with you.\"" },
  { id:"t2", label:"Touch 2", method:"Text or Email", timing:"5–7 days after quote",    scriptHint:"\"Hey [Name], just checking back in — still thinking things over? Totally get it, just want to make sure I'm here if anything comes up.\"" },
  { id:"t3", label:"Touch 3", method:"Phone Call",    timing:"14 days — call if ghosted",scriptHint:"\"Hey [Name], this is [Your Name] — I know life gets busy. Just wanted to personally reach out one more time. We'd love to earn your business — if the numbers don't work, totally fine too. Just let me know either way.\"", critical:true },
];

const NURTURE_TOUCHES = [
  { id:"n1", label:"Touch 1", method:"Email",        timing:"Day 3",    preview:"Educational email — why proper base/installation matters." },
  { id:"n2", label:"Touch 2", method:"Text",         timing:"Week 3",   preview:"Before/after photo from a recent similar job." },
  { id:"n3", label:"Touch 3", method:"Email",        timing:"Month 2",  preview:"Social proof — paste 2–3 of your best Google reviews." },
  { id:"n4", label:"Touch 4", method:"Text",         timing:"Month 3",  preview:"Availability / urgency: \"Heading into busy season.\"" },
  { id:"n5", label:"Touch 5", method:"Email",        timing:"Month 4–5",preview:"Before/after email from a recent similar project." },
  { id:"n6", label:"Touch 6", method:"Email + Text", timing:"Month 6",  preview:"Final check-in: \"Not pushing — just wanted to see where things stand.\"", critical:true },
];

const ACTIVITY_TYPES = [
  { id:"inbound_call",  label:"Customer Called In",          icon:"📞", color:C.accent },
  { id:"inbound_text",  label:"Customer Texted",             icon:"💬", color:C.accent },
  { id:"inbound_email", label:"Customer Emailed",            icon:"📧", color:C.accent },
  { id:"question",      label:"Customer Asked a Question",   icon:"❓", color:C.gold },
  { id:"revisit",       label:"Second Site Visit Requested", icon:"🏡", color:C.warn },
  { id:"negotiating",   label:"Negotiating Price",           icon:"💰", color:C.warn },
  { id:"quote_revised", label:"Quote Revised",               icon:"✏️", color:C.purple },
  { id:"note",          label:"General Note",                icon:"📝", color:C.muted },
];

const phases = [
  { id:"open", label:"Open the Call", icon:"👋", color:C.accent,
    steps:[
      {type:"say",  text:"Hey [Name]! This is [Your Name] over at Native Groundworks — how you doing today?", note:"Casual and warm. Wait for them to actually answer before moving on."},
      {type:"say",  text:"Hey, so I saw your message come through — looks like you're thinking about doing some work at the house. Tell me a little bit about what you got going on.", note:"Don't jump into questions. Let them open up naturally first."},
    ], checks:["Introduced myself + company name","Let them respond before moving on"] },

  { id:"discover", label:"Learn the Project", icon:"🔍", color:C.gold,
    steps:[
      {type:"ask", text:"So what are you thinking — patio, drainage, landscaping, irrigation... what's the main thing you're looking to get done?", note:"Let them describe it. Note all services mentioned.", listen:["Hardscape / patio / walls","Drainage / water issues","Landscape / plants","Sod","Pond / water feature","Irrigation","Lighting","Full outdoor transformation"]},
      {type:"ask", text:"And where's the property located?", note:"Confirm service area before going further."},
      {type:"ask", text:"Is this one specific thing, or are you thinking about doing a few things together?", note:"Multi-service = bigger job, likely needs design."},
      {type:"ask", text:"Do you have a rough idea of the size or scope — smaller focused project or big transformation?", note:"Scope check. Drives pricing range."},
      {type:"ask", text:"Have you had anyone else out to look at it yet, or are we your first call?", note:"First call = early stage. Has quotes = motivated, possibly price shopping."},
      {type:"ask", text:"And just before I forget — how did you hear about us?", note:"Log their answer in the source selector at the bottom of the form.", critical:true},
    ], checks:["Service type(s) noted","Service area confirmed","Single or multi-service?","Scope / size noted","First call or shopping around?","Source captured ✓"] },

  { id:"price", label:"Give a Ballpark", icon:"💰", color:C.warn,
    steps:[
      {type:"bridge", text:"Okay — based on what you're describing, let me give you a rough idea of what we typically see on something like this, just so we're in the same ballpark before we schedule anything.", note:"Use the estimator at the top — select all services, configure each one."},
      {type:"say",    text:"So a project like that — we're typically somewhere in the $[X]–$[Y] range. That's fully installed, everything done the right way. Does that feel like it's in the neighborhood of what you were thinking?", note:"Read the TOTAL from the estimator. Say it confidently. Then stop talking — let them react.", critical:true},
    ], checks:["Selected all applicable services","Configured each service","Gave the total range","Paused after the number"] },

  { id:"design_fee", label:"Design Fee (if needed)", icon:"✏️", color:C.purple,
    steps:[
      {type:"bridge", text:"Based on what you're describing, this is the kind of project where we'd want to put together a proper design before we start throwing numbers around.", note:"Only bring this up for complex / multi-service jobs."},
      {type:"say",    text:"The way we handle design is — we can do a hand drawing / concept sketch which runs anywhere from $300–$700, or if you want a full 3D rendering so you can really visualize it, that's $500–$1,500. Either way, that fee gets applied toward the project if you move forward with us.", note:"Frame it as a benefit. The credit toward the project is the key selling point.", critical:true},
    ], checks:["Design fee mentioned naturally","Explained hand drawing vs 3D","Mentioned fee applies toward project"] },

  { id:"route", label:"Handle Their Reaction", icon:"🔀", color:C.accent,
    routes:[
      { trigger:"\"Yeah, that sounds about right\"",          label:"QUALIFIED", color:C.success, steps:[{type:"say", text:"Perfect — sounds like we're in the same ballpark. Honestly the best thing to do is get one of us out there to take a look. We can usually get you a pretty solid number right on-site. We're booking about [X weeks] out — I've got [Day] or [Day], which one works better for you?", note:"Move straight to booking."}] },
      { trigger:"\"That's a bit more than we were thinking\"", label:"EDUCATE",   color:C.warn,    steps:[{type:"say", text:"Yeah, I hear you — we're not the cheapest option and I'll be straight with you about why. We do everything right the first time — proper drainage, proper base, proper install. A lot of guys cut corners and you end up paying for it twice. That said — what kind of number were you hoping to be at?", note:"Within 20–30%? Keep going. Way off? Disqualify."}] },
      { trigger:"\"Budget is only $1K–$3K\" / can't afford it",label:"DISQUALIFY",color:C.danger,  steps:[{type:"say", text:"I really appreciate you being upfront — that genuinely helps. Honest answer: for that budget, we're probably not going to be the right fit. The way we build and the materials we use, we just can't do it justice at that price point. I wouldn't want to take your money and cut corners — that's just not how we operate. I hope we can work together down the road.", note:"Be warm. Do NOT book a site visit.", critical:true}] },
      { trigger:"\"We haven't thought about budget yet\"",     label:"EDUCATE",   color:C.gold,    steps:[{type:"say", text:"Totally fair — most people haven't. Based on what you described, something like that typically runs somewhere in the $[X]–$[Y] range with us. Does that feel workable?", note:"Read the number from the estimator. Then gauge their reaction."}] },
    ], checks:["Identified reaction type","Responded with the right route"] },

  { id:"close", label:"Book the Site Visit", icon:"📅", color:C.accent,
    steps:[
      {type:"ask", text:"What's your timeline on this — trying to get it done this season, or more of a longer-term thing?", note:"Urgency check. 'This season' = motivated. 'No rush' = nurture."},
      {type:"say", text:"Awesome. Let me get you on the schedule. We're booking site visits about [X weeks] out — I've got [Day] morning or [Day] afternoon, which works better for you?", note:"Always two specific options. Never open-ended."},
      {type:"say", text:"Perfect. I'll shoot you a confirmation to [number/email]. Someone from our team will be there [day] at [time] — they'll walk the space with you, talk through everything, and get you a solid number before they leave.", note:"'Get you a number before they leave' sets the on-site quoting expectation."},
    ], checks:["Timeline / urgency noted","Offered two specific time slots","Confirmation sent","Told them they'll get a number on-site","✅ SITE VISIT BOOKED"] },
];

// ─── PRICING ──────────────────────────────────────────────────────────────────
function calcSvcRange(svc, config) {
  if (!config) return null;
  if (svc.pricing.type === "sqft") {
    const sz = svc.pricing.sizes.find(s => s.id === config.sizeId); if (!sz) return null;
    let lo = Math.round(sz.lo * svc.pricing.priceLo / 500) * 500, hi = Math.round(sz.hi * svc.pricing.priceHi / 500) * 500;
    (config.addons || []).forEach(id => { const a = svc.pricing.addons.find(x => x.id === id); if (a) { lo += a.lo; hi += a.hi; } });
    return { lo, hi };
  }
  const t = (svc.pricing.tiers || []).find(t => t.label === config.tierId);
  return t ? { lo: t.lo, hi: t.hi } : null;
}

function ServicePanel({ svc, config, onChange }) {
  const p = svc.pricing, range = calcSvcRange(svc, config);
  const toggleAddon = id => { const cur = config.addons || []; onChange({ ...config, addons: cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id] }); };
  return (
    <div style={{ background: C.bg, border: "1px solid " + C.accent + "33", borderRadius: 9, padding: 14, marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ color: C.accent, fontWeight: 800, fontSize: 14 }}>{svc.icon} {svc.label}</span>
        {range ? <span style={{ color: C.accent, fontFamily: "monospace", fontWeight: 900, fontSize: 15 }}>${range.lo.toLocaleString()} – ${range.hi.toLocaleString()}</span> : <span style={{ color: C.muted, fontSize: 12 }}>select size below</span>}
      </div>
      {p.type === "sqft" && <>
        <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px 0" }}>Patio Size</p>
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{p.sizes.map(s => <button key={s.id} onClick={() => onChange({ ...config, sizeId: s.id })} style={{ flex: 1, padding: "8px 4px", borderRadius: 6, border: "2px solid " + (config.sizeId === s.id ? C.accent : C.border), background: config.sizeId === s.id ? C.accent + "20" : C.surface, color: config.sizeId === s.id ? C.accent : C.muted, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.15s" }}><div>{s.label}</div><div style={{ fontSize: 9, opacity: 0.8 }}>{s.sub}</div></button>)}</div>
        <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px 0" }}>Add-ons</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{p.addons.map(a => { const on = (config.addons || []).includes(a.id); return <button key={a.id} onClick={() => toggleAddon(a.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", borderRadius: 6, border: "1px solid " + (on ? C.gold : C.border), background: on ? C.gold + "18" : C.surface, color: on ? C.gold : C.muted, fontSize: 12, fontWeight: on ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}><span>{a.icon} {a.label}</span><span style={{ fontFamily: "monospace", fontSize: 10 }}>+${a.lo.toLocaleString()}–${a.hi.toLocaleString()}</span></button>; })}</div>
      </>}
      {p.type === "tiers" && <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{p.tiers.map(t => <button key={t.label} onClick={() => onChange({ ...config, tierId: t.label })} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 6, border: "2px solid " + (config.tierId === t.label ? C.accent : C.border), background: config.tierId === t.label ? C.accent + "20" : C.surface, color: config.tierId === t.label ? C.accent : C.muted, fontSize: 12, fontWeight: config.tierId === t.label ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}><span>{t.label}</span><span style={{ fontFamily: "monospace", fontSize: 11 }}>${t.lo.toLocaleString()}–${t.hi.toLocaleString()}</span></button>)}</div>}
      {svc.designFee && <div style={{ marginTop: 10 }}><p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px 0" }}>Design Fee (if needed)</p><div style={{ display: "flex", gap: 5 }}>{[["none","None"],["hand","Hand Drawing $300–$700"],["render","3D Rendering $500–$1,500"]].map(([val, lbl]) => <button key={val} onClick={() => onChange({ ...config, designType: val })} style={{ flex: 1, padding: "5px 4px", borderRadius: 5, border: "1px solid " + ((config.designType || "none") === val ? C.purple : C.border), background: (config.designType || "none") === val ? C.purple + "22" : C.bg, color: (config.designType || "none") === val ? C.purple : C.muted, fontSize: 10, fontWeight: (config.designType || "none") === val ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>{lbl}</button>)}</div></div>}
    </div>
  );
}

function MultiCalc({ onTotal, onServices }) {
  const [selected, setSelected] = useState([]);
  const [configs, setConfigs] = useState({});
  const toggle = id => {
    const next = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id];
    setSelected(next);
    if (!configs[id]) setConfigs(c => ({ ...c, [id]: { addons: [], designType: "none" } }));
    if (onServices) onServices(next.map(sid => SERVICES.find(s => s.id === sid)?.label).filter(Boolean).join(" + "));
  };
  const update = (id, cfg) => setConfigs(c => ({ ...c, [id]: cfg }));
  const items = selected.map(id => { const svc = SERVICES.find(s => s.id === id); const range = calcSvcRange(svc, configs[id]); return { svc, range }; }).filter(x => x.range);
  const totalLo = items.reduce((a, x) => a + x.range.lo, 0), totalHi = items.reduce((a, x) => a + x.range.hi, 0);
  useEffect(() => { if (onTotal) onTotal(items.length > 0 ? { lo: totalLo, hi: totalHi } : null); }, [totalLo, totalHi]);
  return (
    <div style={{ background: C.surface, border: "1px solid " + C.gold + "44", borderRadius: 12, padding: 16, marginBottom: 16 }}>
      <p style={{ color: C.gold, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 14px 0", fontWeight: 800 }}>💰 Job Estimator</p>
      <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px 0" }}>Services on this job (select all that apply)</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 16 }}>{SERVICES.map(s => { const on = selected.includes(s.id); return <button key={s.id} onClick={() => toggle(s.id)} style={{ padding: "6px 11px", borderRadius: 20, border: "2px solid " + (on ? C.accent : C.border), background: on ? C.accent + "22" : C.bg, color: on ? C.accent : C.muted, fontSize: 12, fontWeight: on ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>{s.icon} {s.label}</button>; })}</div>
      {selected.map(id => { const svc = SERVICES.find(s => s.id === id); return <ServicePanel key={id} svc={svc} config={configs[id] || { addons: [], designType: "none" }} onChange={cfg => update(id, cfg)} />; })}
      {items.length > 0 && <div style={{ background: C.card, border: "1px solid " + C.border, borderRadius: 9, padding: "12px 14px", marginTop: 8 }}>
        <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px 0", fontWeight: 700 }}>Estimate Breakdown</p>
        {items.map(({ svc, range }) => <div key={svc.id} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid " + C.faint }}><span style={{ color: C.text, fontSize: 13 }}>{svc.icon} {svc.label}</span><span style={{ color: C.muted, fontFamily: "monospace", fontSize: 12 }}>${range.lo.toLocaleString()} – ${range.hi.toLocaleString()}</span></div>)}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}><span style={{ color: C.text, fontWeight: 800, fontSize: 14 }}>Total Estimate</span><span style={{ color: C.accent, fontFamily: "monospace", fontWeight: 900, fontSize: 20 }}>${totalLo.toLocaleString()} – ${totalHi.toLocaleString()}</span></div>
        <div style={{ background: C.accent + "15", border: "1px solid " + C.accent + "44", borderRadius: 7, padding: "10px 12px", marginTop: 10 }}>
          <p style={{ color: C.muted, fontSize: 10, margin: "0 0 3px 0", textTransform: "uppercase", letterSpacing: 1 }}>Say this on the call:</p>
          <p style={{ color: C.accent, fontFamily: "Georgia, serif", fontSize: 14, fontStyle: "italic", margin: 0 }}>"So based on what you're describing, we're typically looking somewhere in the <strong style={{ fontStyle: "normal" }}>${totalLo.toLocaleString()} – ${totalHi.toLocaleString()}</strong> range, fully installed, everything done the right way."</p>
        </div>
      </div>}
      {selected.length === 0 && <p style={{ textAlign: "center", color: C.faint, fontSize: 13, padding: "12px 0" }}>Select services above to build the estimate</p>}
    </div>
  );
}

// ─── SMALL UI ──────────────────────────────────────────────────────────────────
function Pill({ children, color }) { return <span style={{ background: color + "22", color, border: "1px solid " + color + "44", borderRadius: 4, padding: "2px 9px", fontSize: 10, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "monospace" }}>{children}</span>; }
function Chk({ checked, onChange, label }) {
  return (<label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", padding: "5px 0" }}>
    <div onClick={onChange} style={{ width: 18, height: 18, borderRadius: 4, flexShrink: 0, marginTop: 1, border: "2px solid " + (checked ? C.accent : C.faint), background: checked ? C.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>{checked && <span style={{ color: C.bg, fontSize: 11, fontWeight: 900 }}>✓</span>}</div>
    <span style={{ color: checked ? C.muted : C.text, fontSize: 13, lineHeight: 1.5, textDecoration: checked ? "line-through" : "none" }}>{label}</span>
  </label>);
}
function Inp({ label, value, onChange, placeholder, type = "text" }) {
  return (<div style={{ marginBottom: 10 }}>
    <label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>{label}</label>
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "9px 11px", color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
  </div>);
}
function StepCard({ step }) {
  const tc = { say: C.accent, ask: C.gold, bridge: C.muted }, tl = { say: "SAY", ask: "ASK", bridge: "BRIDGE" };
  return (<div style={{ background: C.bg, border: "1px solid " + (step.critical ? C.warn + "55" : C.border), borderLeft: "3px solid " + (step.critical ? C.warn : tc[step.type] || C.muted), borderRadius: 7, padding: "12px 14px", marginBottom: 8 }}>
    <div style={{ display: "flex", gap: 7, alignItems: "center", marginBottom: 7, flexWrap: "wrap" }}><Pill color={tc[step.type] || C.muted}>{tl[step.type] || step.type}</Pill>{step.critical && <Pill color={C.warn}>KEY LINE</Pill>}</div>
    <p style={{ color: C.text, fontFamily: "Georgia, serif", fontSize: 14, lineHeight: 1.7, margin: "0 0 8px 0", fontStyle: "italic" }}>"{step.text}"</p>
    {step.note && <p style={{ color: C.muted, fontSize: 12, margin: 0, lineHeight: 1.5 }}>💡 {step.note}</p>}
    {step.listen && <div style={{ marginTop: 8 }}><p style={{ color: C.muted, fontSize: 10, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 5px 0" }}>Listen for:</p><div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{step.listen.map((l, i) => <span key={i} style={{ background: C.faint, color: C.muted, borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>{l}</span>)}</div></div>}
  </div>);
}
function PhaseCard({ phase, checks, onCheck }) {
  const [open, setOpen] = useState(false);
  const total = (phase.checks || []).length, done = (checks || []).filter(Boolean).length, allDone = total > 0 && done === total;
  return (<div style={{ background: C.surface, border: "1px solid " + (allDone ? phase.color + "66" : C.border), borderRadius: 10, marginBottom: 8, overflow: "hidden" }}>
    <button onClick={() => setOpen(o => !o)} style={{ width: "100%", background: "transparent", border: "none", padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
      <span style={{ fontSize: 17 }}>{phase.icon}</span><span style={{ flex: 1, textAlign: "left", color: C.text, fontWeight: 700, fontSize: 14 }}>{phase.label}</span>
      {total > 0 && <span style={{ background: allDone ? phase.color + "33" : C.faint, color: allDone ? phase.color : C.muted, borderRadius: 20, padding: "2px 9px", fontSize: 11, fontWeight: 700 }}>{done}/{total}</span>}
      <span style={{ color: C.muted, fontSize: 13 }}>{open ? "▲" : "▼"}</span>
    </button>
    {open && <div style={{ padding: "0 16px 16px", borderTop: "1px solid " + C.border }}>
      {phase.steps && <div style={{ marginTop: 14 }}>{phase.steps.map((s, i) => <StepCard key={i} step={s} />)}</div>}
      {phase.routes && <div style={{ marginTop: 14 }}>{phase.routes.map((r, i) => <div key={i} style={{ background: C.card, border: "1px solid " + r.color + "33", borderLeft: "3px solid " + r.color, borderRadius: 8, padding: "12px 14px", marginBottom: 10 }}><div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}><Pill color={r.color}>{r.label}</Pill><span style={{ color: C.muted, fontSize: 12 }}>if they say: <em style={{ color: C.text }}>{r.trigger}</em></span></div>{r.steps.map((s, j) => <StepCard key={j} step={s} />)}</div>)}</div>}
      {phase.checks && <div style={{ marginTop: 14, background: C.card, borderRadius: 8, padding: "10px 12px" }}><p style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", margin: "0 0 8px 0", fontWeight: 700 }}>Before moving on:</p>{phase.checks.map((c, i) => <Chk key={i} checked={!!checks[i]} onChange={() => onCheck(i)} label={c} />)}</div>}
    </div>}
  </div>);
}

// ─── FOLLOW-UP + NURTURE ──────────────────────────────────────────────────────
function FollowUpTracker({ lead, onUpdate }) {
  const touches = lead.touches || {}, activity = lead.activity || [];
  const [newNote, setNewNote] = useState(""), [newType, setNewType] = useState("note"), [showActivity, setShowActivity] = useState(false);
  const logTouch = id => onUpdate({ ...lead, touches: { ...touches, [id]: new Date().toLocaleDateString() }, stage: lead.stage === "quoted" ? "followup" : lead.stage });
  const clearTouch = id => { const u = { ...touches }; delete u[id]; onUpdate({ ...lead, touches: u }); };
  const addActivity = () => { if (!newNote.trim()) return; onUpdate({ ...lead, activity: [{ id: Date.now(), type: newType, note: newNote.trim(), date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }, ...activity] }); setNewNote(""); };
  return (<div>
    <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 10, padding: 14, marginBottom: 12 }}>
      <p style={{ color: C.warn, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 12px 0" }}>📬 Follow-Up Touches</p>
      {FOLLOW_UPS.map(fu => { const done = !!touches[fu.id]; return <div key={fu.id} style={{ background: C.surface, border: "1px solid " + (done ? C.accent + "44" : C.border), borderRadius: 8, padding: "10px 12px", marginBottom: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
          <div style={{ flex: 1 }}><div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}><span style={{ color: done ? C.accent : C.text, fontWeight: 700, fontSize: 13 }}>{fu.label}</span><Pill color={fu.critical ? C.warn : C.muted}>{fu.method}</Pill>{done && <Pill color={C.accent}>Done {touches[fu.id]}</Pill>}</div>
            <p style={{ color: C.muted, fontSize: 11, margin: "0 0 6px 0" }}>⏱ {fu.timing}</p>
            <p style={{ color: C.text, fontFamily: "Georgia, serif", fontSize: 12, lineHeight: 1.6, margin: 0, fontStyle: "italic", opacity: 0.85 }}>{fu.scriptHint}</p></div>
          <button onClick={() => done ? clearTouch(fu.id) : logTouch(fu.id)} style={{ flexShrink: 0, padding: "6px 10px", borderRadius: 6, border: "1px solid " + (done ? C.danger + "44" : C.accent + "66"), background: done ? C.danger + "15" : C.accent + "15", color: done ? C.danger : C.accent, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{done ? "Undo" : "Mark Done"}</button>
        </div>
      </div>; })}
      {touches.t1 && touches.t2 && touches.t3 && <div style={{ background: C.danger + "15", border: "1px solid " + C.danger + "33", borderRadius: 7, padding: "8px 12px", marginTop: 4 }}><p style={{ color: C.danger, fontSize: 12, fontWeight: 700, margin: 0 }}>All 3 touches done — mark as Closed – Lost or move to Nurture.</p></div>}
    </div>
    <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 10, padding: 14 }}>
      <p style={{ color: C.accent, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 10px 0" }}>📋 Activity Log</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>{ACTIVITY_TYPES.map(a => <button key={a.id} onClick={() => setNewType(a.id)} style={{ padding: "4px 9px", borderRadius: 6, fontSize: 11, fontWeight: 600, border: "1px solid " + (newType === a.id ? a.color : C.border), background: newType === a.id ? a.color + "22" : C.bg, color: newType === a.id ? a.color : C.muted, cursor: "pointer" }}>{a.icon} {a.label}</button>)}</div>
      <div style={{ display: "flex", gap: 8 }}><input value={newNote} onChange={e => setNewNote(e.target.value)} onKeyDown={e => e.key === "Enter" && addActivity()} placeholder="Log a note..." style={{ flex: 1, background: C.surface, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 11px", color: C.text, fontSize: 13, outline: "none" }} /><button onClick={addActivity} style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: C.accent, color: C.bg, fontSize: 13, fontWeight: 800, cursor: "pointer" }}>+ Log</button></div>
      {activity.length > 0 && <><button onClick={() => setShowActivity(s => !s)} style={{ background: "transparent", border: "none", color: C.muted, fontSize: 12, cursor: "pointer", padding: "6px 0 0 0" }}>{showActivity ? "▲ Hide" : "▼ Show"} {activity.length} entr{activity.length === 1 ? "y" : "ies"}</button>
        {showActivity && activity.map(e => { const t = ACTIVITY_TYPES.find(a => a.id === e.type) || ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1]; return <div key={e.id} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid " + C.faint }}><span style={{ fontSize: 16 }}>{t.icon}</span><div style={{ flex: 1 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}><span style={{ color: t.color, fontSize: 11, fontWeight: 700 }}>{t.label}</span><span style={{ color: C.muted, fontSize: 10 }}>{e.date}</span></div><p style={{ color: C.text, fontSize: 13, margin: 0 }}>{e.note}</p></div></div>; })}</>}
    </div>
  </div>);
}

function NurtureTracker({ lead, onUpdate }) {
  const ntouches = lead.ntouches || {}, activity = lead.activity || [];
  const [note, setNote] = useState(""), [showLog, setShowLog] = useState(false);
  const logTouch = id => onUpdate({ ...lead, ntouches: { ...ntouches, [id]: new Date().toLocaleDateString() } });
  const clearTouch = id => { const u = { ...ntouches }; delete u[id]; onUpdate({ ...lead, ntouches: u }); };
  const moveToPipeline = () => onUpdate({ ...lead, stage: "visit", ntouches: {}, activity: [{ id: Date.now(), type: "note", note: "Moved from Nurture to pipeline.", date: new Date().toLocaleDateString(), time: "" }, ...activity] });
  const addNote = () => { if (!note.trim()) return; onUpdate({ ...lead, activity: [{ id: Date.now(), type: "note", note: note.trim(), date: new Date().toLocaleDateString(), time: "" }, ...activity] }); setNote(""); };
  const doneTouches = NURTURE_TOUCHES.filter(t => !!ntouches[t.id]).length;
  return (<div>
    <div style={{ background: C.teal + "18", border: "1px solid " + C.teal + "44", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
      <p style={{ color: C.teal, fontWeight: 800, fontSize: 13, margin: "0 0 6px 0" }}>🌱 How Nurture Works</p>
      <p style={{ color: C.muted, fontSize: 12, margin: "0 0 10px 0", lineHeight: 1.6 }}>Work through all 6 touches over 6 months. Check this tab weekly and mark off what you've sent. When they respond, hit "Move to Pipeline."</p>
      <button onClick={moveToPipeline} style={{ padding: "8px 14px", borderRadius: 7, border: "none", background: C.teal, color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>🚀 Move to Pipeline →</button>
    </div>
    <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 10, padding: 14, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><p style={{ color: C.teal, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: 0 }}>🌱 Nurture Sequence</p><span style={{ color: C.muted, fontSize: 11 }}>{doneTouches}/6 sent</span></div>
      <div style={{ background: C.faint, borderRadius: 4, height: 4, overflow: "hidden", marginBottom: 14 }}><div style={{ height: "100%", width: (doneTouches / 6 * 100) + "%", background: C.teal, borderRadius: 4, transition: "width 0.3s" }} /></div>
      {NURTURE_TOUCHES.map(t => { const done = !!ntouches[t.id]; return <div key={t.id} style={{ background: C.surface, border: "1px solid " + (done ? C.teal + "44" : C.border), borderRadius: 8, padding: "10px 12px", marginBottom: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
          <div style={{ flex: 1 }}><div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4, flexWrap: "wrap" }}><span style={{ color: done ? C.teal : C.text, fontWeight: 700, fontSize: 13 }}>{t.label}</span><span style={{ background: C.gold + "22", color: C.gold, borderRadius: 4, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{t.method}</span><span style={{ color: C.muted, fontSize: 11 }}>⏱ {t.timing}</span>{done && <span style={{ background: C.teal + "22", color: C.teal, borderRadius: 4, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>Sent {ntouches[t.id]}</span>}{t.critical && <span style={{ background: C.warn + "22", color: C.warn, borderRadius: 4, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>FINAL</span>}</div>
            <p style={{ color: C.muted, fontSize: 12, margin: 0, lineHeight: 1.55, fontStyle: "italic" }}>{t.preview}</p></div>
          <button onClick={() => done ? clearTouch(t.id) : logTouch(t.id)} style={{ flexShrink: 0, padding: "5px 9px", borderRadius: 6, border: "1px solid " + (done ? C.danger + "44" : C.teal + "66"), background: done ? C.danger + "15" : C.teal + "15", color: done ? C.danger : C.teal, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{done ? "Undo" : "Mark Sent"}</button>
        </div>
      </div>; })}
    </div>
    <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 10, padding: 14 }}>
      <p style={{ color: C.accent, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 10px 0" }}>📋 Notes</p>
      <div style={{ display: "flex", gap: 8 }}><input value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === "Enter" && addNote()} placeholder="Log a note..." style={{ flex: 1, background: C.surface, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 11px", color: C.text, fontSize: 13, outline: "none" }} /><button onClick={addNote} style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: C.accent, color: C.bg, fontSize: 13, fontWeight: 800, cursor: "pointer" }}>+ Log</button></div>
      {activity.length > 0 && <><button onClick={() => setShowLog(s => !s)} style={{ background: "transparent", border: "none", color: C.muted, fontSize: 12, cursor: "pointer", padding: "6px 0 0 0" }}>{showLog ? "▲ Hide" : "▼ Show"} {activity.length} entr{activity.length === 1 ? "y" : "ies"}</button>
        {showLog && activity.map(e => <div key={e.id} style={{ display: "flex", gap: 10, padding: "7px 0", borderBottom: "1px solid " + C.faint }}><span>📝</span><div><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: C.muted, fontSize: 11 }}>Note</span><span style={{ color: C.muted, fontSize: 10 }}>{e.date}</span></div><p style={{ color: C.text, fontSize: 13, margin: 0 }}>{e.note}</p></div></div>)}</>}
    </div>
  </div>);
}

// ─── SOURCE SELECTOR ──────────────────────────────────────────────────────────
function SourceSelector({ howContacted, onHowContacted, howFound, onHowFound, sourceDetail, onSourceDetail, quality, onQuality }) {
  const found = HOW_FOUND.find(s => s.id === howFound);
  return (<div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 10, padding: 14, marginBottom: 10 }}>
    <p style={{ color: C.accent, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 12px 0" }}>📡 Lead Source</p>
    <p style={{ color: C.muted, fontSize: 11, margin: "0 0 8px 0" }}>How did they contact us?</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>{HOW_CONTACTED.map(c => <button key={c.id} onClick={() => onHowContacted(c.id)} style={{ padding: "5px 10px", borderRadius: 6, border: "2px solid " + (howContacted === c.id ? C.accent : C.border), background: howContacted === c.id ? C.accent + "22" : C.bg, color: howContacted === c.id ? C.accent : C.muted, fontSize: 12, fontWeight: howContacted === c.id ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>{c.icon} {c.label}</button>)}</div>
    <p style={{ color: C.muted, fontSize: 11, margin: "0 0 8px 0" }}>How did they find us?</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: found?.detail ? 10 : 14 }}>{HOW_FOUND.map(s => <button key={s.id} onClick={() => { onHowFound(s.id); onSourceDetail(""); if (onQuality) onQuality(s.quality || "unknown"); }} style={{ padding: "5px 10px", borderRadius: 6, border: "2px solid " + (howFound === s.id ? C.gold : C.border), background: howFound === s.id ? C.gold + "22" : C.bg, color: howFound === s.id ? C.gold : C.muted, fontSize: 12, fontWeight: howFound === s.id ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>{s.label}</button>)}</div>
    {found?.detail && <div style={{ marginBottom: 14 }}><label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>{found.detailLabel}</label><input value={sourceDetail} onChange={e => onSourceDetail(e.target.value)} placeholder="Type here..." style={{ width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "9px 11px", color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} /></div>}
    <p style={{ color: C.muted, fontSize: 11, margin: "0 0 8px 0" }}>Lead Quality</p>
    <div style={{ display: "flex", gap: 6 }}>{LEAD_QUALITY.map(q => <button key={q.id} onClick={() => onQuality(q.id)} style={{ flex: 1, padding: "7px 6px", borderRadius: 6, border: "2px solid " + (quality === q.id ? q.color : C.border), background: quality === q.id ? q.color + "22" : C.bg, color: quality === q.id ? q.color : C.muted, fontSize: 12, fontWeight: quality === q.id ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>{q.label}</button>)}</div>
  </div>);
}

// ─── QUOTE HISTORY ────────────────────────────────────────────────────────────
function QuoteHistory({ lead, onUpdate }) {
  const [quotes, setQuotes] = useState(lead.quoteHistory || []);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("first");
  const [saved, setSaved] = useState(false);

  // Keep local quotes in sync if lead prop changes
  useEffect(() => { setQuotes(lead.quoteHistory || []); }, [lead.id]);

  const addQuote = () => {
    if (!amount.trim()) return;
    const formatted = "$" + parseInt(amount.replace(/[^0-9]/g, "")).toLocaleString();
    const newQ = { id: Date.now(), amount: formatted, note: note.trim(), status, date: new Date().toLocaleDateString(), version: quotes.length + 1 };
    const newQuotes = [...quotes, newQ];
    setQuotes(newQuotes);
    setAmount(""); setNote("");
    const updated = { ...lead, quoteHistory: newQuotes, quoteAmount: newQ.amount, stage: "quoted" };
    onUpdate(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const removeQuote = (id) => {
    const newQuotes = quotes.filter(q => q.id !== id);
    setQuotes(newQuotes);
    const updated = { ...lead, quoteHistory: newQuotes, quoteAmount: newQuotes.length > 0 ? newQuotes[newQuotes.length-1].amount : "" };
    onUpdate(updated);
  };

  return (<div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 10, padding: 14, marginBottom: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
      <p style={{ color: C.purple, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: 0 }}>✏️ Quote History</p>
      {saved && <span style={{ color: C.success, fontSize: 11, fontWeight: 700 }}>✅ Saved!</span>}
    </div>
    <p style={{ color: C.muted, fontSize: 11, margin: "0 0 12px 0" }}>All revisions = ONE job for close rate. Log every version here.</p>

    {quotes.length === 0 && <p style={{ color: C.faint, fontSize: 12, margin: "0 0 12px 0", textAlign: "center" }}>No quotes logged yet. Add one below.</p>}

    {quotes.map(q => {
      const qs = QUOTE_STATUS.find(s => s.id === q.status) || QUOTE_STATUS[0];
      return <div key={q.id} style={{ background: C.surface, border: "1px solid " + qs.color + "33", borderLeft: "3px solid " + qs.color, borderRadius: 7, padding: "10px 12px", marginBottom: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ color: C.purple, fontWeight: 800, fontSize: 13 }}>v{q.version}</span>
            <span style={{ background: qs.color + "22", color: qs.color, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>{qs.label}</span>
            <span style={{ color: C.muted, fontSize: 11 }}>{q.date}</span>
          </div>
          <span style={{ color: C.gold, fontFamily: "monospace", fontWeight: 900, fontSize: 16 }}>{q.amount}</span>
        </div>
        {q.note && <p style={{ color: C.muted, fontSize: 11, margin: "5px 0 5px 0" }}>{q.note}</p>}
        <button onClick={() => removeQuote(q.id)} style={{ marginTop: 4, padding: "3px 8px", borderRadius: 4, border: "1px solid " + C.danger + "44", background: "transparent", color: C.danger, fontSize: 10, cursor: "pointer" }}>Remove</button>
      </div>;
    })}

    <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 9, padding: 12, marginTop: 8 }}>
      <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px 0", fontWeight: 700 }}>Log New Quote Version</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
        {QUOTE_STATUS.map(s => <button key={s.id} onClick={() => setStatus(s.id)} style={{ padding: "6px 10px", borderRadius: 6, border: "2px solid " + (status === s.id ? s.color : C.border), background: status === s.id ? s.color + "22" : C.bg, color: status === s.id ? s.color : C.muted, fontSize: 11, fontWeight: status === s.id ? 700 : 400, cursor: "pointer" }}>{s.label}</button>)}
      </div>
      <div style={{ marginBottom: 8 }}>
        <label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>Quote Amount *</label>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: amount ? C.accent : C.muted, fontWeight: 900, fontSize: 16 }}>$</span>
          <input value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9]/g, ""))} placeholder="32500" type="number" style={{ width: "100%", background: C.bg, border: "1px solid " + (amount ? C.accent : C.border), borderRadius: 6, padding: "10px 12px 10px 26px", color: C.text, fontSize: 15, fontWeight: 700, outline: "none", boxSizing: "border-box" }} />
        </div>
        {amount && <p style={{ color: C.accent, fontSize: 12, margin: "4px 0 0 0", fontWeight: 700 }}>${parseInt(amount).toLocaleString()}</p>}
      </div>
      <div style={{ marginBottom: 10 }}>
        <label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>Note (optional)</label>
        <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Customer requested smaller patio" style={{ width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "9px 12px", color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
      </div>
      <button onClick={addQuote} disabled={!amount.trim()} style={{ width: "100%", padding: "12px", borderRadius: 7, border: "none", background: amount.trim() ? C.purple : C.faint, color: amount.trim() ? "#fff" : C.muted, fontSize: 14, fontWeight: 800, cursor: amount.trim() ? "pointer" : "not-allowed", transition: "all 0.2s" }}>
        💾 Save Quote Version
      </button>
    </div>
  </div>);
}

// ─── CALL TAB ─────────────────────────────────────────────────────────────────
function CallTab({ onSaveLead }) {
  const initChecks = () => phases.reduce((acc, p) => { acc[p.id] = (p.checks || []).map(() => false); return acc; }, {});
  const [checks, setChecks] = useState(initChecks);
  const [callCount, setCallCount] = useState(1);
  const [total, setTotal] = useState(null);
  const [contact, setContact] = useState({ firstName:"", lastName:"", email:"", phone:"", company:"", street:"", city:"", state:"", zip:"", country:"United States", projectType:"", notes:"" });
  const [howContacted, setHowContacted] = useState("");
  const [howFound, setHowFound] = useState("");
  const [sourceDetail, setSourceDetail] = useState("");
  const [quality, setQuality] = useState("unknown");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const handleCheck = (pid, idx) => setChecks(s => ({ ...s, [pid]: s[pid].map((v, i) => i === idx ? !v : v) }));
  const handleReset = () => { setChecks(initChecks()); setCallCount(n => n + 1); setTotal(null); setContact({ firstName:"", lastName:"", email:"", phone:"", company:"", street:"", city:"", state:"", zip:"", country:"United States", projectType:"", notes:"" }); setHowContacted(""); setHowFound(""); setSourceDetail(""); setQuality("unknown"); setSaved(false); setError(null); };

  const doneChecks = Object.values(checks).reduce((a, arr) => a + arr.filter(Boolean).length, 0);
  const totalChecks = phases.reduce((a, p) => a + (p.checks || []).length, 0);
  const pct = totalChecks ? Math.round((doneChecks / totalChecks) * 100) : 0;
  const sourceLabel = howFound ? (HOW_FOUND.find(s => s.id === howFound)?.label || "") + (sourceDetail ? " — " + sourceDetail : "") : "";
  const contactedLabel = howContacted ? (HOW_CONTACTED.find(c => c.id === howContacted)?.label || "") : "";

  const handleSave = async () => {
    if (!contact.firstName && !contact.lastName) return;
    setSaving(true); setError(null);
    const leadId = Date.now().toString();
    const lead = { id: leadId, ...contact, range: total, rangeLo: total ? total.lo : "", rangeHi: total ? total.hi : "", stage: "new", quality, howContacted: contactedLabel, howFound: sourceLabel, createdAt: new Date().toLocaleDateString(), siteVisitDate:"", quoteDate:"", quoteType:"", quoteAmount:"", quoteHistory:[], touches:{}, ntouches:{}, activity:[] };
    if (SHEET_URL && SHEET_URL !== "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
      try { await fetch(SHEET_URL, { method:"POST", mode:"no-cors", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ action:"addLead", lead:{
        "Lead ID": leadId,
        "Date Created": lead.createdAt,
        "First Name": lead.firstName, "Last Name": lead.lastName,
        "Email": lead.email, "Phone": lead.phone, "Company": lead.company,
        "Street": lead.street, "City": lead.city, "State": lead.state,
        "ZIP": lead.zip, "Country": lead.country,
        "Services Requested": lead.projectType,
        "Ballpark Low": lead.rangeLo, "Ballpark High": lead.rangeHi,
        "How Contacted": contactedLabel, "How Found Us": sourceLabel,
        "Lead Quality": quality, "Stage": "New Lead", "Notes": lead.notes,
        "Follow-Up Touch 1": "", "Follow-Up Touch 2": "", "Follow-Up Touch 3": "",
        "Nurture Touch 1": "", "Nurture Touch 2": "", "Nurture Touch 3": "",
        "Nurture Touch 4": "", "Nurture Touch 5": "", "Nurture Touch 6": "",
        "Latest Quote Status": "", "Quote v1": "", "Quote v2": "", "Quote v3": "",
        "Activity Log": "",
      }}) }); }
      catch (e) { setError("Couldn't reach Google Sheets — lead saved locally only."); }
    }
    onSaveLead(lead); setSaving(false); setSaved(true);
  };

  return (<div>
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div><h2 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 2px 0" }}>Screening Call</h2><p style={{ color: C.muted, fontSize: 12, margin: 0 }}>Call #{callCount}</p></div>
        <button onClick={handleReset} style={{ background: C.faint, border: "1px solid " + C.border, borderRadius: 7, padding: "8px 14px", color: C.muted, fontSize: 12, cursor: "pointer", fontWeight: 700 }}>↺ New Call</button>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}><span style={{ color: C.muted, fontSize: 11 }}>Script progress</span><span style={{ color: C.accent, fontSize: 11, fontWeight: 700 }}>{pct}% · {doneChecks}/{totalChecks}</span></div>
      <div style={{ background: C.faint, borderRadius: 4, height: 5, overflow: "hidden" }}><div style={{ height: "100%", width: pct + "%", background: C.accent, borderRadius: 4, transition: "width 0.3s" }} /></div>
    </div>
    <MultiCalc onTotal={setTotal} onServices={v => setContact(s => ({ ...s, projectType: v }))} />
    <p style={{ color: C.muted, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, margin: "0 0 8px 0" }}>Call Script</p>
    <div key={callCount}>{phases.map(p => <PhaseCard key={p.id} phase={p} checks={checks[p.id]} onCheck={idx => handleCheck(p.id, idx)} />)}</div>
    <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 10, padding: 16, marginTop: 16 }}>
      <p style={{ color: C.accent, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 4px 0" }}>📇 Contact Info</p>
      <p style={{ color: C.muted, fontSize: 11, margin: "0 0 14px 0" }}>Collect at the end of the call, after booking the site visit.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 10px" }}><Inp label="First Name" value={contact.firstName} onChange={v => setContact(s => ({ ...s, firstName: v }))} placeholder="Jane" /><Inp label="Last Name" value={contact.lastName} onChange={v => setContact(s => ({ ...s, lastName: v }))} placeholder="Smith" /></div>
      <Inp label="Phone Number" value={contact.phone} onChange={v => setContact(s => ({ ...s, phone: v }))} placeholder="(555) 555-5555" type="tel" />
      <Inp label="Email Address" value={contact.email} onChange={v => setContact(s => ({ ...s, email: v }))} placeholder="jane@email.com" type="email" />
      <Inp label="Company Name (optional)" value={contact.company} onChange={v => setContact(s => ({ ...s, company: v }))} placeholder="ABC Company" />
      <Inp label="Street Address" value={contact.street} onChange={v => setContact(s => ({ ...s, street: v }))} placeholder="123 Main St" />
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "0 8px" }}><Inp label="City" value={contact.city} onChange={v => setContact(s => ({ ...s, city: v }))} placeholder="Annapolis" /><Inp label="State" value={contact.state} onChange={v => setContact(s => ({ ...s, state: v }))} placeholder="MD or DE" /><Inp label="ZIP" value={contact.zip} onChange={v => setContact(s => ({ ...s, zip: v }))} placeholder="21401" /></div>
      <div style={{ background: C.faint, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 11px", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: C.muted, fontSize: 12 }}>Country</span><span style={{ color: C.text, fontSize: 12, fontWeight: 700 }}>United States 🇺🇸</span></div>
      <Inp label="Services" value={contact.projectType} onChange={v => setContact(s => ({ ...s, projectType: v }))} placeholder="e.g. Patio + landscape + lighting" />
      <div><label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>Notes</label><textarea value={contact.notes} onChange={e => setContact(s => ({ ...s, notes: e.target.value }))} placeholder="Timeline, budget reaction, anything else..." rows={2} style={{ width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "9px 11px", color: C.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} /></div>
    </div>
    <SourceSelector howContacted={howContacted} onHowContacted={setHowContacted} howFound={howFound} onHowFound={setHowFound} sourceDetail={sourceDetail} onSourceDetail={setSourceDetail} quality={quality} onQuality={setQuality} />
    <div style={{ marginTop: 4, background: C.surface, border: "1px solid " + (saved ? C.success + "66" : C.border), borderRadius: 10, padding: 16 }}>
      {total && <div style={{ background: C.accent + "15", border: "1px solid " + C.accent + "44", borderRadius: 7, padding: "8px 12px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: C.muted, fontSize: 12 }}>Ballpark given:</span><span style={{ color: C.accent, fontWeight: 900, fontFamily: "monospace", fontSize: 15 }}>${total.lo.toLocaleString()} – ${total.hi.toLocaleString()}</span></div>}
      {error && <p style={{ color: C.warn, fontSize: 12, margin: "0 0 10px 0" }}>⚠️ {error}</p>}
      {saved ? <div style={{ textAlign: "center", padding: "8px 0" }}><p style={{ color: C.success, fontWeight: 700, fontSize: 15, margin: 0 }}>✅ Lead saved!</p><p style={{ color: C.muted, fontSize: 12, margin: "4px 0 0 0" }}>Saved to app + Google Sheets.</p></div>
        : <button onClick={handleSave} disabled={saving || (!contact.firstName && !contact.lastName)} style={{ width: "100%", padding: "12px", borderRadius: 8, border: "none", background: (contact.firstName || contact.lastName) ? C.accent : C.faint, color: (contact.firstName || contact.lastName) ? C.bg : C.muted, fontSize: 14, fontWeight: 800, cursor: (contact.firstName || contact.lastName) ? "pointer" : "not-allowed", transition: "all 0.2s" }}>{saving ? "Saving..." : "Save Lead to Tracker →"}</button>}
    </div>
  </div>);
}

// ─── PIPELINE DASHBOARD ───────────────────────────────────────────────────────
function Dashboard({ leads }) {
  const now = new Date();
  const thisMonth = now.getMonth(), thisYear = now.getFullYear();
  const isThisMonth = l => { try { const d = new Date(l.createdAt); return d.getMonth() === thisMonth && d.getFullYear() === thisYear; } catch { return false; } };
  const isThisYear = l => { try { return new Date(l.createdAt).getFullYear() === thisYear; } catch { return false; } };

  const parseAmt = amt => parseFloat((amt || "0").replace(/[^0-9.]/g, "")) || 0;

  // Core counts
  const allLeads = leads.length;
  const wonLeads = leads.filter(l => l.stage === "closed_w");
  const lostLeads = leads.filter(l => l.stage === "closed_l");
  // Pre-quote pipeline: leads that haven't received a real quote yet
  const pipelineLeads = leads.filter(l => ["new","visit","design","quote_needed"].includes(l.stage));
  // Quotes out: real quotes actively being considered
  const quotesOutLeads = leads.filter(l => ["quoted","followup"].includes(l.stage));
  // Ever quoted: reached quote stage (for funnel math)
  const everQuoted = leads.filter(l => ["quoted","followup","closed_w","closed_l"].includes(l.stage));

  // Funnel rates
  const leadToQuoteRate = allLeads > 0 ? Math.round(everQuoted.length / allLeads * 100) : 0;
  const quoteCloseRate = (wonLeads.length + lostLeads.length) > 0 ? Math.round(wonLeads.length / (wonLeads.length + lostLeads.length) * 100) : 0;

  // Revenue
  const avg = r => r ? (r.lo + r.hi) / 2 : 0;
  const pipelineVal = pipelineLeads.filter(l => l.range).reduce((a, l) => a + avg(l.range), 0);
  const quotesOutVal = quotesOutLeads.reduce((a, l) => a + parseAmt(l.quoteAmount), 0);
  const wonVal = wonLeads.reduce((a, l) => a + parseAmt(l.quoteAmount), 0);
  const wonValMonth = wonLeads.filter(isThisMonth).reduce((a, l) => a + parseAmt(l.quoteAmount), 0);
  const wonValYear = wonLeads.filter(isThisYear).reduce((a, l) => a + parseAmt(l.quoteAmount), 0);
  const lostVal = lostLeads.reduce((a, l) => a + parseAmt(l.quoteAmount), 0);

  const qualityCounts = LEAD_QUALITY.map(q => ({ ...q, count: leads.filter(l => l.quality === q.id).length })).filter(q => q.count > 0);
  const sourceCounts = HOW_FOUND.map(s => ({ ...s, count: leads.filter(l => l.howFound && l.howFound.startsWith(s.label)).length })).filter(s => s.count > 0).sort((a,b) => b.count - a.count).slice(0,5);

  const StatBox = ({ label, value, color, sub }) => (
    <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 9, padding: "12px 10px", flex: 1, minWidth: 0 }}>
      <p style={{ color: color || C.accent, fontWeight: 900, fontSize: 18, margin: "0 0 2px 0", fontFamily: "monospace" }}>{value}</p>
      <p style={{ color: C.text, fontSize: 10, fontWeight: 700, margin: "0 0 2px 0", lineHeight: 1.3 }}>{label}</p>
      {sub && <p style={{ color: C.muted, fontSize: 9, margin: 0 }}>{sub}</p>}
    </div>
  );

  return (<div style={{ marginBottom: 16 }}>
    <p style={{ color: C.accent, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 800, margin: "0 0 12px 0" }}>📊 Pipeline Dashboard</p>

    {/* Funnel */}
    <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 9, padding: "12px 14px", marginBottom: 8 }}>
      <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px 0", fontWeight: 700 }}>Sales Funnel</p>
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
        <div style={{ textAlign: "center", flex: 1 }}>
          <p style={{ color: C.accent, fontWeight: 900, fontSize: 22, margin: "0 0 2px 0" }}>{allLeads}</p>
          <p style={{ color: C.muted, fontSize: 10, margin: 0 }}>Total Leads</p>
        </div>
        <span style={{ color: C.faint, fontSize: 18 }}>→</span>
        <div style={{ textAlign: "center", flex: 1 }}>
          <p style={{ color: C.gold, fontWeight: 900, fontSize: 22, margin: "0 0 2px 0" }}>{everQuoted.length}</p>
          <p style={{ color: C.muted, fontSize: 10, margin: 0 }}>Got Quotes</p>
          <p style={{ color: C.gold, fontSize: 10, fontWeight: 700, margin: 0 }}>{leadToQuoteRate}%</p>
        </div>
        <span style={{ color: C.faint, fontSize: 18 }}>→</span>
        <div style={{ textAlign: "center", flex: 1 }}>
          <p style={{ color: C.success, fontWeight: 900, fontSize: 22, margin: "0 0 2px 0" }}>{wonLeads.length}</p>
          <p style={{ color: C.muted, fontSize: 10, margin: 0 }}>Closed Won</p>
          <p style={{ color: C.success, fontSize: 10, fontWeight: 700, margin: 0 }}>{quoteCloseRate}% close</p>
        </div>
        <span style={{ color: C.faint, fontSize: 18 }}>→</span>
        <div style={{ textAlign: "center", flex: 1 }}>
          <p style={{ color: C.danger, fontWeight: 900, fontSize: 22, margin: "0 0 2px 0" }}>{lostLeads.length}</p>
          <p style={{ color: C.muted, fontSize: 10, margin: 0 }}>Lost</p>
          {lostVal > 0 && <p style={{ color: C.danger, fontSize: 10, fontWeight: 700, margin: 0 }}>${Math.round(lostVal/1000)}K</p>}
        </div>
      </div>
    </div>

    {/* Revenue */}
    <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
      <StatBox label="Pre-Quote Pipeline" value={"$" + Math.round(pipelineVal/1000) + "K"} color={C.gold} sub="est. value" />
      <StatBox label="Quotes Out" value={"$" + Math.round(quotesOutVal/1000) + "K"} color={C.accent} sub={quotesOutLeads.length + " quotes"} />
    </div>
    <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
      <StatBox label="Won This Month" value={"$" + Math.round(wonValMonth/1000) + "K"} color={C.success} />
      <StatBox label="Won This Year" value={"$" + Math.round(wonValYear/1000) + "K"} color={C.success} />
      <StatBox label="Won All Time" value={"$" + Math.round(wonVal/1000) + "K"} color={C.success} />
    </div>

    {/* Quality */}
    {qualityCounts.length > 0 && <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 9, padding: "12px 14px", marginBottom: 8 }}>
      <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px 0", fontWeight: 700 }}>Lead Quality</p>
      <div style={{ display: "flex", gap: 6 }}>{qualityCounts.map(q => <div key={q.id} style={{ flex: 1, textAlign: "center", background: q.color + "18", border: "1px solid " + q.color + "33", borderRadius: 7, padding: "8px 4px" }}><p style={{ color: q.color, fontWeight: 900, fontSize: 18, margin: "0 0 2px 0" }}>{q.count}</p><p style={{ color: q.color, fontSize: 10, fontWeight: 700, margin: 0 }}>{q.label}</p></div>)}</div>
    </div>}

    {/* Sources */}
    {sourceCounts.length > 0 && <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 9, padding: "12px 14px" }}>
      <p style={{ color: C.muted, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px 0", fontWeight: 700 }}>Top Lead Sources</p>
      {sourceCounts.map(s => <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: "1px solid " + C.faint }}>
        <span style={{ color: C.text, fontSize: 12 }}>{s.label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ background: C.accent, height: 5, borderRadius: 3, width: Math.max(16, sourceCounts.length > 0 ? s.count / Math.max(1, ...sourceCounts.map(x => x.count)) * 70 : 0) + "px" }} />
          <span style={{ color: C.accent, fontWeight: 700, fontSize: 12, minWidth: 16 }}>{s.count}</span>
        </div>
      </div>)}
    </div>}
  </div>);
}

function NurtureChip({ ntouches }) {
  const nd = Object.values(ntouches).filter(Boolean).length;
  const nn = ["n1","n2","n3","n4","n5","n6"].find(t => !ntouches[t]);
  return <span style={{ color: C.teal, fontSize: 11, fontWeight: 700, background: C.teal + "18", borderRadius: 4, padding: "1px 6px" }}>🌱 {nn ? "Touch " + nn[1] + " due" : "All sent"} ({nd}/6)</span>;
}

// ─── LEAD CARD ────────────────────────────────────────────────────────────────
function LeadCard({ lead, onUpdate, onDelete }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("details");
  const [edit, setEdit] = useState({ ...lead });
  const stage = STAGES.find(s => s.id === (lead.stage || "new")) || STAGES[0];
  const quality = LEAD_QUALITY.find(q => q.id === (lead.quality || "unknown")) || LEAD_QUALITY[3];
  const touchesDone = Object.values(lead.touches || {}).filter(Boolean).length;
  const activityCount = (lead.activity || []).length;
  const quoteCount = (lead.quoteHistory || []).length;
  const isClosed = lead.stage === "closed_w" || lead.stage === "closed_l";
  const save = () => { onUpdate(edit); setOpen(false); };
  const quickStage = (e, id) => {
    e.stopPropagation();
    let updated = { ...lead, stage: id };
    // When closing, auto-use most recent quote amount if available
    if ((id === "closed_w" || id === "closed_l") && lead.quoteHistory && lead.quoteHistory.length > 0) {
      const lastQuote = lead.quoteHistory[lead.quoteHistory.length - 1];
      updated.quoteAmount = lastQuote.amount;
    }
    onUpdate(updated);
  };
  const nextTouch = ["t1","t2","t3"].find(t => !(lead.touches || {})[t]);
  const touchLabel = nextTouch ? { t1: "Touch 1 due", t2: "Touch 2 due", t3: "📞 Call them!" }[nextTouch] : "All touches done";
  const touchColor = nextTouch === "t3" ? C.danger : nextTouch ? C.warn : C.muted;

  return (<div style={{ background: C.surface, borderRadius: 10, marginBottom: 8, overflow: "hidden", border: "1px solid " + stage.color + "33", borderLeft: "4px solid " + stage.color }}>
    <div style={{ padding: "11px 14px", cursor: "pointer" }} onClick={() => setOpen(o => !o)}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
            <span style={{ color: C.text, fontWeight: 800, fontSize: 14 }}>{lead.firstName} {lead.lastName}</span>
            <span style={{ background: stage.color + "22", color: stage.color, borderRadius: 4, padding: "1px 8px", fontSize: 10, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase" }}>{stage.label}</span>
            <span style={{ background: quality.color + "22", color: quality.color, borderRadius: 4, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{quality.label}</span>
          </div>
          <p style={{ color: C.muted, fontSize: 11, margin: "0 0 3px 0" }}>{lead.projectType || "Project TBD"} · {lead.createdAt}</p>
          {lead.returningCustomer && <p style={{ color: C.gold, fontSize: 11, fontWeight: 700, margin: "0 0 3px 0" }}>⭐ Returning Customer{lead.previousJobDate ? " · Last job: " + lead.previousJobDate : ""}{lead.previousJobAmount ? " · " + lead.previousJobAmount : ""}</p>}
          {lead.howFound && <p style={{ color: C.muted, fontSize: 11, margin: "0 0 5px 0" }}>📡 {lead.howFound}</p>}
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 7 }}>
            {lead.range && lead.range.lo && lead.range.hi && <span style={{ color: C.accent, fontSize: 11, fontFamily: "monospace", fontWeight: 700, background: C.accent + "15", borderRadius: 4, padding: "1px 6px" }}>${Number(lead.range.lo).toLocaleString()}–${Number(lead.range.hi).toLocaleString()}</span>}
            {lead.quoteAmount && <span style={{ color: C.gold, fontSize: 11, fontWeight: 700, background: C.gold + "18", borderRadius: 4, padding: "1px 6px" }}>💵 {lead.quoteAmount}{quoteCount > 1 ? " (v" + quoteCount + ")" : ""}</span>}
            {(lead.stage === "quoted" || lead.stage === "followup") && <span style={{ color: touchColor, fontSize: 11, fontWeight: 700, background: touchColor + "18", borderRadius: 4, padding: "1px 6px" }}>📬 {touchLabel}{touchesDone > 0 ? " (" + touchesDone + "/3)" : ""}</span>}
            {lead.stage === "nurture" && <NurtureChip ntouches={lead.ntouches || {}} />}
            {activityCount > 0 && <span style={{ color: C.muted, fontSize: 11, background: C.faint, borderRadius: 4, padding: "1px 6px" }}>📋 {activityCount} log{activityCount > 1 ? "s" : ""}</span>}
          </div>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }} onClick={e => e.stopPropagation()}>
            {!isClosed && <button onClick={e => quickStage(e, "closed_w")} style={{ padding: "4px 11px", borderRadius: 5, border: "1px solid " + C.success + "66", background: C.success + "18", color: C.success, fontSize: 11, fontWeight: 800, cursor: "pointer" }}>✓ Won</button>}
            {!isClosed && <button onClick={e => quickStage(e, "closed_l")} style={{ padding: "4px 11px", borderRadius: 5, border: "1px solid " + C.danger + "66", background: C.danger + "18", color: C.danger, fontSize: 11, fontWeight: 800, cursor: "pointer" }}>✗ Lost</button>}
            {!isClosed && lead.stage !== "quote_needed" && <button onClick={e => quickStage(e, "quote_needed")} style={{ padding: "4px 11px", borderRadius: 5, border: "1px solid #f39c1266", background: "#f39c1218", color: "#f39c12", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>📋 Quote Needed</button>}
            {!isClosed && <button onClick={e => quickStage(e, "nurture")} style={{ padding: "4px 11px", borderRadius: 5, border: "1px solid " + C.teal + "66", background: C.teal + "18", color: C.teal, fontSize: 11, fontWeight: 800, cursor: "pointer" }}>🌱 Nurture</button>}
            {isClosed && <button onClick={e => quickStage(e, "new")} style={{ padding: "4px 11px", borderRadius: 5, border: "1px solid " + C.muted + "55", background: C.faint, color: C.muted, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>↺ Reopen</button>}
          </div>
        </div>
        <span style={{ color: C.muted, fontSize: 14, flexShrink: 0, paddingTop: 2 }}>{open ? "▲" : "▼"}</span>
      </div>
    </div>

    {open && <div style={{ borderTop: "1px solid " + C.border }}>
      <div style={{ display: "flex", gap: 2, padding: "8px 14px 0", background: C.card, flexWrap: "wrap" }}>
        {[["details","📝 Details"],["quotes","✏️ Quotes"],["followup","📬 Follow-Up"],...(lead.stage === "nurture" ? [["nurture","🌱 Nurture"]] : [])].map(([id, label]) => <button key={id} onClick={() => setTab(id)} style={{ padding: "6px 12px", borderRadius: "6px 6px 0 0", border: "none", background: tab === id ? C.bg : "transparent", color: tab === id ? C.text : C.muted, fontSize: 12, fontWeight: tab === id ? 700 : 400, cursor: "pointer" }}>{label}</button>)}
      </div>
      <div style={{ padding: "14px" }}>
        {tab === "details" && <div>
          <p style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, margin: "0 0 8px 0" }}>Stage</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>{STAGES.map(s => <button key={s.id} onClick={() => setEdit(e => ({ ...e, stage: s.id }))} style={{ padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, border: "2px solid " + (edit.stage === s.id ? s.color : C.border), background: edit.stage === s.id ? s.color + "22" : C.bg, color: edit.stage === s.id ? s.color : C.muted, transition: "all 0.15s", cursor: "pointer" }}>{s.label}</button>)}</div>
          <p style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, margin: "0 0 8px 0" }}>Lead Quality</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>{LEAD_QUALITY.map(q => <button key={q.id} onClick={() => setEdit(e => ({ ...e, quality: q.id }))} style={{ flex: 1, padding: "6px 4px", borderRadius: 6, fontSize: 11, fontWeight: 700, border: "2px solid " + (edit.quality === q.id ? q.color : C.border), background: edit.quality === q.id ? q.color + "22" : C.bg, color: edit.quality === q.id ? q.color : C.muted, cursor: "pointer" }}>{q.label}</button>)}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 10px" }}><Inp label="First Name" value={edit.firstName || ""} onChange={v => setEdit(e => ({ ...e, firstName: v }))} placeholder="First" /><Inp label="Last Name" value={edit.lastName || ""} onChange={v => setEdit(e => ({ ...e, lastName: v }))} placeholder="Last" /></div>
          <Inp label="Phone" value={edit.phone || ""} onChange={v => setEdit(e => ({ ...e, phone: v }))} placeholder="(555) 555-5555" />
          <Inp label="Email" value={edit.email || ""} onChange={v => setEdit(e => ({ ...e, email: v }))} placeholder="email" />
          <Inp label="Company" value={edit.company || ""} onChange={v => setEdit(e => ({ ...e, company: v }))} placeholder="Company (optional)" />
          <Inp label="Street" value={edit.street || ""} onChange={v => setEdit(e => ({ ...e, street: v }))} placeholder="123 Main St" />
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "0 8px" }}><Inp label="City" value={edit.city || ""} onChange={v => setEdit(e => ({ ...e, city: v }))} placeholder="City" /><Inp label="State" value={edit.state || ""} onChange={v => setEdit(e => ({ ...e, state: v }))} placeholder="MD" /><Inp label="ZIP" value={edit.zip || ""} onChange={v => setEdit(e => ({ ...e, zip: v }))} placeholder="21401" /></div>
          <Inp label="Services" value={edit.projectType || ""} onChange={v => setEdit(e => ({ ...e, projectType: v }))} placeholder="e.g. Patio + lighting" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 10px" }}><Inp label="Site Visit Date" value={edit.siteVisitDate || ""} onChange={v => setEdit(e => ({ ...e, siteVisitDate: v }))} placeholder="MM/DD/YY" /><Inp label="Quote Date" value={edit.quoteDate || ""} onChange={v => setEdit(e => ({ ...e, quoteDate: v }))} placeholder="MM/DD/YY" /></div>
          <p style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, margin: "4px 0 8px 0" }}>Quote Type</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{["On-Site","Design Needed","Pending"].map(t => <button key={t} onClick={() => setEdit(e => ({ ...e, quoteType: t }))} style={{ flex: 1, padding: "7px 6px", borderRadius: 6, fontSize: 11, fontWeight: 700, border: "2px solid " + (edit.quoteType === t ? C.accent : C.border), background: edit.quoteType === t ? C.accent + "20" : C.bg, color: edit.quoteType === t ? C.accent : C.muted, cursor: "pointer" }}>{t}</button>)}</div>
          {lead.range && <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 12px", marginBottom: 10 }}><span style={{ color: C.muted, fontSize: 11 }}>Original ballpark: </span><span style={{ color: C.accent, fontFamily: "monospace", fontWeight: 700 }}>${lead.range.lo.toLocaleString()} – ${lead.range.hi.toLocaleString()}</span></div>}
          {lead.howFound && <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 12px", marginBottom: 6 }}><span style={{ color: C.muted, fontSize: 11 }}>Found via: </span><span style={{ color: C.gold, fontSize: 12, fontWeight: 700 }}>{lead.howFound}</span></div>}
          {lead.howContacted && <div style={{ background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 12px", marginBottom: 10 }}><span style={{ color: C.muted, fontSize: 11 }}>Contacted via: </span><span style={{ color: C.accent, fontSize: 12, fontWeight: 700 }}>{lead.howContacted}</span></div>}
          <div style={{ marginBottom: 12 }}><label style={{ color: C.muted, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 4 }}>Notes</label><textarea value={edit.notes || ""} onChange={e => setEdit(s => ({ ...s, notes: e.target.value }))} rows={2} style={{ width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 6, padding: "9px 11px", color: C.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} /></div>
          <div style={{ display: "flex", gap: 8 }}><button onClick={save} style={{ flex: 1, padding: "10px", borderRadius: 7, border: "none", background: C.accent, color: C.bg, fontSize: 13, fontWeight: 800, cursor: "pointer" }}>Save Changes</button><button onClick={() => onDelete(lead.id)} style={{ padding: "10px 14px", borderRadius: 7, border: "1px solid " + C.danger + "44", background: "transparent", color: C.danger, fontSize: 13, cursor: "pointer" }}>Delete</button></div>
        </div>}
        {tab === "quotes" && <QuoteHistory lead={lead} onUpdate={updated => { onUpdate(updated); }} />}
        {tab === "followup" && <FollowUpTracker lead={lead} onUpdate={onUpdate} />}
        {tab === "nurture" && <NurtureTracker lead={lead} onUpdate={onUpdate} />}
      </div>
    </div>}
  </div>);
}

// ─── LEADS TAB ────────────────────────────────────────────────────────────────
function LeadsTab({ leads, onUpdate, onDelete }) {
  const [filter, setFilter] = useState("all");
  const [qualityFilter, setQualityFilter] = useState("all");
  const [showDashboard, setShowDashboard] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState("");

  const counts = STAGES.reduce((acc, s) => { acc[s.id] = leads.filter(l => (l.stage || "new") === s.id).length; return acc; }, {});
  const needsFollowUp = leads.filter(l => l.stage === "quoted" || l.stage === "followup").length;
  const inNurture = leads.filter(l => l.stage === "nurture").length;

  let filtered = filter === "all" ? leads : leads.filter(l => (l.stage || "new") === filter);
  if (qualityFilter !== "all") filtered = filtered.filter(l => l.quality === qualityFilter);

  const importFromSheet = async () => {
    setImporting(true); setImportMsg("Checking sheet for new leads...");
    try {
      const res = await fetch(SHEET_URL + "?action=getLeads");
      const data = await res.json();
      if (data.leads && data.leads.length > 0) {
        setImportMsg(data.leads.length + " lead(s) found — tap Save Lead on any new ones.");
      } else {
        setImportMsg("No new leads found in sheet.");
      }
    } catch { setImportMsg("Couldn't reach sheet. Check connection."); }
    setImporting(false);
    setTimeout(() => setImportMsg(""), 4000);
  };

  return (<div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
      <h2 style={{ fontSize: 20, fontWeight: 900, margin: 0 }}>Lead Tracker</h2>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: C.muted, fontSize: 12 }}>{leads.length} total</span>
        <button onClick={() => setShowDashboard(s => !s)} style={{ background: C.faint, border: "1px solid " + C.border, borderRadius: 6, padding: "5px 10px", color: C.muted, fontSize: 11, cursor: "pointer" }}>{showDashboard ? "Hide Stats" : "📊 Stats"}</button>
      </div>
    </div>

    {showDashboard && leads.length > 0 && (() => { try { return <Dashboard leads={leads} />; } catch(e) { return <div style={{color:C.warn,padding:12,fontSize:12}}>⚠️ Dashboard error — {e.message}</div>; } })()}

    {needsFollowUp > 0 && <div style={{ background: C.warn + "18", border: "1px solid " + C.warn + "44", borderRadius: 8, padding: "9px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 16 }}>📬</span><span style={{ color: C.warn, fontSize: 13, fontWeight: 700 }}>{needsFollowUp} lead{needsFollowUp > 1 ? "s" : ""} need{needsFollowUp === 1 ? "s" : ""} follow-up</span></div>}
    {inNurture > 0 && <div style={{ background: C.teal + "18", border: "1px solid " + C.teal + "44", borderRadius: 8, padding: "9px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 16 }}>🌱</span><span style={{ color: C.teal, fontSize: 13, fontWeight: 700 }}>{inNurture} lead{inNurture > 1 ? "s" : ""} in nurture — check weekly</span></div>}

    {/* Quality filter */}
    <div style={{ display: "flex", gap: 5, marginBottom: 8, flexWrap: "wrap" }}>
      <button onClick={() => setQualityFilter("all")} style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "1px solid " + (qualityFilter === "all" ? C.accent : C.border), background: qualityFilter === "all" ? C.accent + "22" : C.bg, color: qualityFilter === "all" ? C.accent : C.muted, cursor: "pointer" }}>All Quality</button>
      {LEAD_QUALITY.map(q => <button key={q.id} onClick={() => setQualityFilter(qualityFilter === q.id ? "all" : q.id)} style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "1px solid " + (qualityFilter === q.id ? q.color : C.border), background: qualityFilter === q.id ? q.color + "22" : C.bg, color: qualityFilter === q.id ? q.color : C.muted, cursor: "pointer" }}>{q.label}</button>)}
    </div>

    {/* Stage filter */}
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
      <button onClick={() => setFilter("all")} style={{ padding: "5px 11px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "2px solid " + (filter === "all" ? C.accent : C.border), background: filter === "all" ? C.accent + "22" : C.bg, color: filter === "all" ? C.accent : C.muted, cursor: "pointer" }}>All ({leads.length})</button>
      {STAGES.map(s => <button key={s.id} onClick={() => setFilter(s.id)} style={{ padding: "5px 11px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "2px solid " + (filter === s.id ? s.color : C.border), background: filter === s.id ? s.color + "22" : C.bg, color: filter === s.id ? s.color : C.muted, cursor: "pointer" }}>{s.label} {counts[s.id] > 0 ? "(" + counts[s.id] + ")" : ""}</button>)}
    </div>

    {filtered.length === 0
      ? <div style={{ textAlign: "center", padding: "40px 20px", color: C.muted }}><p style={{ fontSize: 32, margin: "0 0 8px 0" }}>📋</p><p style={{ fontSize: 14, margin: 0 }}>{leads.length === 0 ? "No leads yet. Save one from the Call tab." : "No leads match this filter."}</p></div>
      : filtered.slice().reverse().map(lead => <LeadCard key={lead.id} lead={lead} onUpdate={onUpdate} onDelete={onDelete} />)}
  </div>);
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState(0);
  const [leads, setLeads] = useState(() => {
    try { const saved = localStorage.getItem("ng_leads"); return saved ? JSON.parse(saved) : []; } catch { return []; }
  });
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [syncMsg, setSyncMsg] = useState("");

  // Save to localStorage whenever leads change
  useEffect(() => {
    try { localStorage.setItem("ng_leads", JSON.stringify(leads)); } catch {}
  }, [leads]);

  // Load leads from Google Sheet on startup
  useEffect(() => { syncFromSheet(); }, []);

  const syncFromSheet = async () => {
    if (!SHEET_URL || SHEET_URL.includes("YOUR_GOOGLE")) return;
    setSyncing(true); setSyncMsg("Syncing...");
    try {
      const res = await fetch(SHEET_URL + "?action=getLeads");
      const data = await res.json();
      if (data.result === "success" && data.leads) {
        setLeads(current => {
          const merged = [...current];
          data.leads.forEach(sheetLead => {
            const idx = merged.findIndex(l =>
              (sheetLead.email && l.email && l.email.toLowerCase() === sheetLead.email.toLowerCase()) ||
              (sheetLead.phone && l.phone && l.phone.replace(/\D/g,"") === sheetLead.phone.replace(/\D/g,"")) ||
              l.id.toString() === sheetLead.id.toString()
            );
            if (idx === -1) {
              // New lead from sheet — add it
              merged.push({ ...sheetLead, touches: {}, ntouches: {}, activity: [], quoteHistory: [] });
            } else {
              // Existing lead — merge sheet data but keep local activity/touches/quoteHistory
              merged[idx] = {
                ...sheetLead,
                touches:      merged[idx].touches || {},
                ntouches:     merged[idx].ntouches || {},
                activity:     merged[idx].activity || [],
                quoteHistory: merged[idx].quoteHistory || [],
              };
            }
          });
          return merged;
        });
        setLastSync(new Date().toLocaleTimeString());
        setSyncMsg("✅ Synced");
      }
    } catch (e) { setSyncMsg("⚠️ Offline — using local data"); }
    setSyncing(false);
    setTimeout(() => setSyncMsg(""), 3000);
  };

  const pushToSheet = async (lead) => {
    if (!SHEET_URL || SHEET_URL.includes("YOUR_GOOGLE")) return;
    const stageLabels = { new:"New Lead", visit:"Site Visit Scheduled", quoted:"Quote Sent", followup:"Following Up", nurture:"Nurture", design:"Design In Progress", quote_needed:"Quote Needed", closed_w:"Closed – Won", closed_l:"Closed – Lost" };

    // Serialize touches
    const t = lead.touches || {};
    const nt = lead.ntouches || {};

    // Serialize quote history
    const qh = lead.quoteHistory || [];
    const qStatuses = qh.map(q => q.status || "first").join("|");

    // Serialize activity log (last 20 entries as text)
    const actLog = (lead.activity || []).slice(0, 20).map(a => a.note || "").filter(Boolean).join(" | ");

    try {
      await fetch(SHEET_URL, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateLead", lead: {
          "Lead ID":             lead.id.toString(),
          "First Name":          lead.firstName || "",
          "Last Name":           lead.lastName || "",
          "Email":               lead.email || "",
          "Phone":               lead.phone || "",
          "Company":             lead.company || "",
          "Street":              lead.street || "",
          "City":                lead.city || "",
          "State":               lead.state || "",
          "ZIP":                 lead.zip || "",
          "Country":             lead.country || "United States",
          "Services Requested":  lead.projectType || "",
          "Ballpark Low":        lead.rangeLo || (lead.range ? lead.range.lo : ""),
          "Ballpark High":       lead.rangeHi || (lead.range ? lead.range.hi : ""),
          "How Contacted":       lead.howContacted || "",
          "How Found Us":        lead.howFound || "",
          "Lead Quality":        lead.quality || "unknown",
          "Stage":               stageLabels[lead.stage] || "New Lead",
          "Notes":               lead.notes || "",
          "Site Visit Date":     lead.siteVisitDate || "",
          "Quote Date":          lead.quoteDate || "",
          "Quote Type":          lead.quoteType || "",
          "Quote Amount":        lead.quoteAmount || "",
          "Follow-Up Touch 1":   t.t1 || "",
          "Follow-Up Touch 2":   t.t2 || "",
          "Follow-Up Touch 3":   t.t3 || "",
          "Nurture Touch 1":     nt.n1 || "",
          "Nurture Touch 2":     nt.n2 || "",
          "Nurture Touch 3":     nt.n3 || "",
          "Nurture Touch 4":     nt.n4 || "",
          "Nurture Touch 5":     nt.n5 || "",
          "Nurture Touch 6":     nt.n6 || "",
          "Latest Quote Status": qh.length > 0 ? (qh[qh.length-1].status || "first") : "",
          "Quote v1":            qh[0] ? qh[0].amount : "",
          "Quote v2":            qh[1] ? qh[1].amount : "",
          "Quote v3":            qh[2] ? qh[2].amount : "",
          "Activity Log":        actLog,
        }})
      });
    } catch {}
  };

  const saveLead = lead => {
    setLeads(ls => {
      // Find existing lead by email or phone
      const exists = ls.findIndex(l =>
        (lead.email && l.email && l.email.toLowerCase() === lead.email.toLowerCase()) ||
        (lead.phone && l.phone && lead.phone.replace(/\D/g,"") === l.phone.replace(/\D/g,""))
      );
      if (exists !== -1) {
        const existing = ls[exists];
        const isClosed = existing.stage === "closed_w" || existing.stage === "closed_l";
        if (isClosed) {
          // Returning customer — create a NEW lead but tag them as returning
          const newLead = { ...lead, returningCustomer: true, previousJobId: existing.id, previousJobDate: existing.createdAt, previousJobAmount: existing.quoteAmount };
          return [...ls, newLead];
        } else {
          // Same active job — enrich existing record
          const updated = { ...existing, ...lead, id: existing.id, touches: existing.touches, ntouches: existing.ntouches, activity: existing.activity, quoteHistory: existing.quoteHistory };
          const newList = ls.map((l, i) => i === exists ? updated : l);
          pushToSheet(updated);
          return newList;
        }
      }
      return [...ls, lead];
    });
  };

  const updateLead = updated => {
    setLeads(ls => ls.map(l => l.id === updated.id ? updated : l));
    pushToSheet(updated);
  };
  const deleteLead = id => setLeads(ls => ls.filter(l => l.id !== id));

  const followUpCount = leads.filter(l => l.stage === "quoted" || l.stage === "followup").length;
  const nurtureCount = leads.filter(l => l.stage === "nurture").length;
  const wonThisMonth = (() => { const now = new Date(); return leads.filter(l => l.stage === "closed_w" && new Date(l.createdAt).getMonth() === now.getMonth() && new Date(l.createdAt).getFullYear() === now.getFullYear()).length; })();

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Helvetica Neue', Helvetica, sans-serif", color: C.text, padding: "20px 14px 48px", maxWidth: 600, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div><p style={{ color: C.accent, fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 3px 0", fontWeight: 800 }}>Native Groundworks</p><h1 style={{ fontSize: 22, fontWeight: 900, margin: 0, letterSpacing: -0.5 }}>Lead System</h1></div>
          <span style={{ color: C.success, fontSize: 10, fontWeight: 700, marginTop: 4 }}>💾 Auto-saved</span>
        </div>
        {leads.length > 0 && <div style={{ display: "flex", gap: 8, marginTop: 12, background: C.surface, borderRadius: 8, padding: "10px 12px", border: "1px solid " + C.border }}>
          <div style={{ textAlign: "center", flex: 1 }}><p style={{ color: C.accent, fontWeight: 900, fontSize: 18, margin: 0 }}>{leads.length}</p><p style={{ color: C.muted, fontSize: 9, margin: 0, textTransform: "uppercase" }}>Leads</p></div>
          <div style={{ width: 1, background: C.border }} />
          <div style={{ textAlign: "center", flex: 1 }}><p style={{ color: C.success, fontWeight: 900, fontSize: 18, margin: 0 }}>{leads.filter(l => l.stage === "closed_w").length}</p><p style={{ color: C.muted, fontSize: 9, margin: 0, textTransform: "uppercase" }}>Won</p></div>
          <div style={{ width: 1, background: C.border }} />
          <div style={{ textAlign: "center", flex: 1 }}><p style={{ color: C.gold, fontWeight: 900, fontSize: 18, margin: 0 }}>{leads.filter(l => l.stage === "quoted" || l.stage === "followup").length}</p><p style={{ color: C.muted, fontSize: 9, margin: 0, textTransform: "uppercase" }}>Open Quotes</p></div>
          <div style={{ width: 1, background: C.border }} />
          <div style={{ textAlign: "center", flex: 1 }}><p style={{ color: C.hot, fontWeight: 900, fontSize: 18, margin: 0 }}>{leads.filter(l => l.quality === "hot").length}</p><p style={{ color: C.muted, fontSize: 9, margin: 0, textTransform: "uppercase" }}>🔥 Hot</p></div>
        </div>}
      </div>
      {syncMsg && <div style={{ background: syncMsg.includes("✅") ? C.success + "18" : C.warn + "18", border: "1px solid " + (syncMsg.includes("✅") ? C.success + "44" : C.warn + "44"), borderRadius: 7, padding: "7px 12px", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: syncMsg.includes("✅") ? C.success : C.warn, fontSize: 12, fontWeight: 700 }}>{syncMsg}</span>
        {lastSync && <span style={{ color: C.muted, fontSize: 10 }}>Last sync: {lastSync}</span>}
      </div>}
      <div style={{ display: "flex", gap: 4, background: C.surface, border: "1px solid " + C.border, borderRadius: 8, padding: 4, marginBottom: 20 }}>
        {["📞  Call", "📋  Leads"].map((label, i) => (
          <button key={i} onClick={() => setTab(i)} style={{ flex: 1, padding: "9px 12px", borderRadius: 6, border: "none", background: tab === i ? C.accent : "transparent", color: tab === i ? C.bg : C.muted, fontWeight: 800, fontSize: 13, cursor: "pointer", transition: "all 0.2s" }}>
            {label}
            {i === 1 && followUpCount > 0 && <span style={{ marginLeft: 5, background: C.warn, color: "#fff", borderRadius: 10, padding: "1px 6px", fontSize: 10, fontWeight: 900 }}>{followUpCount}</span>}
            {i === 1 && nurtureCount > 0 && <span style={{ marginLeft: 4, background: C.teal, color: "#fff", borderRadius: 10, padding: "1px 6px", fontSize: 10, fontWeight: 900 }}>{nurtureCount}</span>}
          </button>
        ))}
        <button onClick={syncFromSheet} disabled={syncing} style={{ padding: "9px 12px", borderRadius: 6, border: "none", background: C.faint, color: syncing ? C.muted : C.accent, fontSize: 12, fontWeight: 700, cursor: syncing ? "not-allowed" : "pointer" }}>{syncing ? "⏳" : "🔄"}</button>
      </div>
      {tab === 0 ? <CallTab onSaveLead={saveLead} /> : <ErrorBoundary><LeadsTab leads={leads} onUpdate={updateLead} onDelete={deleteLead} /></ErrorBoundary>}
      <p style={{ color: C.faint, fontSize: 11, textAlign: "center", marginTop: 20 }}>Bookmark this page · Leads auto-save to this device</p>
    </div>
  );
}
