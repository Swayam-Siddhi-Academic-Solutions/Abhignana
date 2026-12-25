// Pure financial screening engine. Monetary inputs are INR; sales and costs are monthly.
export const example = Object.freeze({name:"Neighbourhood service business",location:"Karnataka",setup:600000,reserve:200000,revenue:180000,variablePercent:35,fixed:90000,demand:"unverified",compliance:"unverified",funding:"unverified"});
export function assess(input) {
  if (!input || typeof input !== "object") throw new TypeError("Enter assessment assumptions.");
  const str=(key,max)=>{const s=typeof input[key]==="string"?input[key].trim():"";if(!s||s.length>max)throw new Error("Invalid "+key);return s};
  const n=(key,min,max)=>{const v=input[key];if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max)throw new Error("Invalid "+key);return v};
  const name=str("name",120),location=str("location",120),setup=n("setup",0,1e10),reserve=n("reserve",0,1e10),revenue=n("revenue",0,1e10),variablePercent=n("variablePercent",0,100),fixed=n("fixed",0,1e10);
  const status=key=>{const s=input[key];if(!["verified","unverified","not-applicable"].includes(s))throw new Error("Invalid "+key);return s};
  const demand=status("demand"),compliance=status("compliance"),funding=status("funding");
  if(setup+reserve<=0||revenue<=0)throw new Error("Enter positive investment and expected sales.");
  const round=n=>Math.round(n*100)/100;
  const c=1-variablePercent/100,investment=setup+reserve,variable=revenue*(1-c),surplus=revenue*c-fixed;
  const breakEven=c>0?fixed/c:null;
  const scenarios=[-20,0,20].map(change=>{const sales=revenue*(1+change/100);return {change,sales:round(sales),surplus:round(sales*c-fixed)}});
  const gap=(revenue-(breakEven??revenue))/revenue*100, downside=scenarios[0].surplus;
  const unverified=[["Customer demand",demand],["Applicable licenses and compliance",compliance],["Capital and funding",funding]].filter(([,s])=>s==="unverified").map(([label])=>label);
  const warnings=[];
  if(c<=0)warnings.push("Variable costs absorb all sales; there is no contribution to fixed costs.");
  if(surplus<=0)warnings.push("Base case does not produce positive operating surplus.");
  if(downside<=0)warnings.push("A 20% sales decline removes the operating surplus.");
  if(reserve<fixed*3)warnings.push("Cash reserve is below three months of entered fixed costs; verify the actual working-capital cycle.");
  if(surplus>0&&investment/surplus>60)warnings.push("Simple payback exceeds five years in this steady-state model.");
  if(unverified.length)warnings.push("Unverified assumptions: "+unverified.join(", ")+".");
  let decision=surplus<=0?"NO-GO on current numbers — revise assumptions":downside<=0?"REWORK — base is positive but downside is not":unverified.length||warnings.length?"PROCEED TO VALIDATION — risks or assumptions need checking":"FINANCIAL SCREEN PASSED — independently validate before investing";
  return {name,location,investment:round(investment),reserve,setup,revenue,variablePercent,variable:round(variable),fixed,surplus:round(surplus),marginPercent:round(surplus/revenue*100),annualSurplus:round(surplus*12),breakEven:breakEven===null?null:round(breakEven),breakEvenPercent:breakEven===null?null:round(breakEven/revenue*100),marginOfSafety:breakEven===null?null:round(gap),paybackMonths:surplus>0?round(investment/surplus):null,scenarios,decision,warnings};
}
