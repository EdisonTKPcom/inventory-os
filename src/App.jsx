import { useState } from "react";

const C = { bg:"#07060F",shell:"#0C0A1A",surface:"#100F1E",card:"#141224",border:"#201E3A",accent:"#A78BFA",accentDim:"#A78BFA12",text:"#DDD8F5",muted:"#3E3860",soft:"#7A74A8" };

const STOCK = [
  { sku:"SKU-2841", name:"Laptop Stand Pro", cat:"Hardware", qty:4, reorder:10, value:1200, warehouse:"KL-01", demand:"high" },
  { sku:"SKU-1190", name:"USB-C Hub 7-in-1", cat:"Hardware", qty:34, reorder:15, value:4250, warehouse:"KL-01", demand:"med" },
  { sku:"SKU-3304", name:"Mechanical Keyboard", cat:"Hardware", qty:18, reorder:10, value:5400, warehouse:"PJ-02", demand:"low" },
  { sku:"SKU-0882", name:"Monitor 27\" 4K", cat:"Hardware", qty:7, reorder:5, value:14000, warehouse:"KL-01", demand:"high" },
  { sku:"SKU-4421", name:"Office Chair Ergo", cat:"Furniture", qty:2, reorder:5, value:3200, warehouse:"PJ-02", demand:"high" },
  { sku:"SKU-2200", name:"Webcam HD 1080p", cat:"Hardware", qty:24, reorder:8, value:2880, warehouse:"KL-01", demand:"med" },
];

const ORDERS = [
  { id:"PO-0441", supplier:"TechSupply Sdn Bhd", items:3, value:8400, eta:"18 Mar", status:"transit" },
  { id:"PO-0440", supplier:"OfficePro MY", items:2, value:3200, eta:"20 Mar", status:"processing" },
  { id:"PO-0439", supplier:"TechSupply Sdn Bhd", items:5, value:12800, eta:"22 Mar", status:"confirmed" },
  { id:"PO-0438", supplier:"Digital Hub KL", items:1, value:960, eta:"14 Mar", status:"delivered" },
];

const TABS = ["Overview","Stock","Orders","Demand Forecast","AI Copilot"];

function AIChat() {
  const [msgs, setMsgs] = useState([{ role:"assistant", text:"Inventory OS AI ready. I can help with demand forecasting, reorder suggestions, and stock analysis." }]);
  const [input, setInput] = useState(""); const [loading, setLoading] = useState(false);
  const ctx = `Inventory OS — Edison Ventures Sdn Bhd | 284 SKUs | 3 warehouses | Mar 2026\nStock value: RM 312,400 | 12 items below reorder point | 34 pending orders RM89,200\nLow stock critical: SKU-2841 (qty:4, reorder:10), SKU-4421 (qty:2, reorder:5)\nWarehouses: KL-01 (primary, 78% capacity), PJ-02 (secondary, 94% capacity), Shah Alam-03 (overflow, 32% capacity)\nTop demand items: Laptop Stand Pro, Monitor 27\", Office Chair Ergo\nSupplier performance: TechSupply A+ (4.8 days avg), OfficePro A (6.2 days), Digital Hub B+ (7.1 days)`;
  const send = async () => {
    if (!input.trim()||loading) return;
    const msg = input.trim(); setInput(""); setMsgs(m=>[...m,{role:"user",text:msg}]); setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,system:`You are Inventory OS AI for a Malaysian company. Be concise, actionable, specific. Context:\n${ctx}`,messages:[...msgs.filter((_,i)=>i>0).map(m=>({role:m.role,content:m.text})),{role:"user",content:msg}]})});
      const d = await res.json();
      setMsgs(m=>[...m,{role:"assistant",text:d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"Error"}]);
    } catch(e){ setMsgs(m=>[...m,{role:"assistant",text:`Error: ${e.message}`}]); }
    setLoading(false);
  };
  return (
    <div style={{display:"flex",flexDirection:"column",height:480}}>
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:10,paddingBottom:12}}>
        {msgs.map((m,i)=>(<div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}><div style={{maxWidth:"80%",padding:"10px 14px",fontSize:13,lineHeight:1.65,background:m.role==="user"?C.accentDim:C.card,border:`1px solid ${m.role==="user"?C.accent+"40":C.border}`,color:m.role==="user"?C.accent:C.text,borderRadius:6,whiteSpace:"pre-wrap"}}>{m.text}</div></div>))}
        {loading&&<div style={{display:"flex"}}><div style={{padding:"10px 14px",background:C.card,border:`1px solid ${C.border}`,color:C.muted,fontSize:13,borderRadius:6}}>···</div></div>}
      </div>
      <div style={{display:"flex",borderTop:`1px solid ${C.border}`,paddingTop:12}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask about stock, demand, suppliers..." style={{flex:1,background:C.card,border:`1px solid ${C.border}`,borderRight:"none",padding:"10px 14px",color:C.text,fontFamily:"inherit",fontSize:13,outline:"none",borderRadius:"5px 0 0 5px"}}/>
        <button onClick={send} disabled={loading} style={{background:C.accent,color:"#000",border:"none",padding:"10px 16px",fontFamily:"inherit",fontSize:12,cursor:"pointer",fontWeight:600,borderRadius:"0 5px 5px 0",opacity:loading?0.5:1}}>↑</button>
      </div>
    </div>
  );
}

export default function InventoryOS() {
  const [tab, setTab] = useState("Overview");
  const [generating, setGenerating] = useState(false);
  const [forecast, setForecast] = useState("");

  const generateForecast = async () => {
    setGenerating(true); setForecast("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:800,system:"You are an inventory demand forecasting AI. Generate a structured demand forecast report with specific SKU recommendations.",messages:[{role:"user",content:"Generate a 30-day demand forecast for Edison Ventures inventory. Stock: 284 SKUs, RM312K value. Critical items: Laptop Stand Pro (qty:4, high demand), Office Chair Ergo (qty:2, high demand), Monitor 27\" (qty:7, high demand). Warehouse KL-01 at 78%, PJ-02 at 94%. Include: top 5 reorder priorities with quantities, warehouse optimization suggestion, supplier timing recommendation. Format clearly with sections."}]})});
      const d = await res.json();
      setForecast(d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"");
    } catch(e){ setForecast(`Error: ${e.message}`); }
    setGenerating(false);
  };

  return (
    <div style={{background:C.bg,minHeight:"100vh",color:C.text,fontFamily:"'DM Mono','JetBrains Mono',monospace"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@800&display=swap');*{box-sizing:border-box;margin:0;padding:0}input{outline:none}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>

      <div style={{borderBottom:`1px solid ${C.border}`,padding:"18px 32px",display:"flex",alignItems:"center",background:C.shell}}>
        <div>
          <div style={{fontSize:9,letterSpacing:4,color:C.muted,textTransform:"uppercase",marginBottom:4}}>ErpOS · Module</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,letterSpacing:-0.5}}><span style={{color:C.accent}}>Inventory</span><span style={{color:C.text}}> OS</span></div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:20}}>
          <span style={{fontSize:11,color:C.muted}}>Edison Ventures Sdn Bhd</span>
          <span style={{width:7,height:7,borderRadius:"50%",background:C.accent,display:"inline-block",animation:"pulse 2s infinite"}}/>
          <span style={{fontSize:11,color:C.accent}}>284 SKUs · 3 Warehouses</span>
        </div>
      </div>

      <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,padding:"0 32px",background:C.shell}}>
        {TABS.map(t=>(<button key={t} onClick={()=>setTab(t)} style={{background:"none",border:"none",padding:"13px 18px",cursor:"pointer",fontSize:11,letterSpacing:1.5,textTransform:"uppercase",color:tab===t?C.accent:C.muted,borderBottom:`2px solid ${tab===t?C.accent:"transparent"}`,marginBottom:-1,transition:"all 0.2s",fontFamily:"inherit"}}>{t}</button>))}
      </div>

      <div style={{padding:"28px 32px",animation:"fadeIn 0.3s ease"}}>

        {tab==="Overview"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
              {[{l:"Stock Value",v:"RM 312K",d:"-3.1% this month",up:false},{l:"Total SKUs",v:"284",d:"3 warehouses",up:null},{l:"Low Stock",v:"12",d:"Reorder needed",up:false},{l:"Pending Orders",v:"34",d:"RM 89,200",up:null}].map((k,i)=>(
                <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderTop:`2px solid ${C.accent}`,padding:"18px 20px",borderRadius:6}}>
                  <div style={{fontSize:9,letterSpacing:2.5,color:C.muted,textTransform:"uppercase",marginBottom:8}}>{k.l}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,color:C.text,marginBottom:4}}>{k.v}</div>
                  <div style={{fontSize:11,color:k.up===true?"#00DBA8":k.up===false?"#FF4757":C.soft}}>{k.d}</div>
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:22}}>
                <div style={{fontSize:9,letterSpacing:3,color:C.muted,textTransform:"uppercase",marginBottom:16}}>Warehouse Capacity</div>
                {[{name:"KL-01 (Primary)",pct:78,color:C.accent},{name:"PJ-02 (Secondary)",pct:94,color:"#FF4757"},{name:"Shah Alam-03",pct:32,color:"#00DBA8"}].map((w,i)=>(
                  <div key={i} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <span style={{fontSize:12,color:C.text}}>{w.name}</span>
                      <span style={{fontSize:12,color:w.pct>90?"#FF4757":w.color}}>{w.pct}%</span>
                    </div>
                    <div style={{height:5,background:C.border,borderRadius:3}}>
                      <div style={{height:"100%",width:`${w.pct}%`,background:w.pct>90?"#FF4757":w.color,borderRadius:3}}/>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:22}}>
                <div style={{fontSize:9,letterSpacing:3,color:C.muted,textTransform:"uppercase",marginBottom:16}}>Critical Alerts</div>
                {STOCK.filter(s=>s.qty<=s.reorder).map((s,i)=>(
                  <div key={i} style={{padding:"10px 14px",background:C.surface,border:`1px solid ${C.border}`,borderLeft:"3px solid #FF4757",fontSize:12,color:C.text,lineHeight:1.6,marginBottom:8,borderRadius:"0 4px 4px 0"}}>
                    <span style={{color:"#FF4757"}}>{s.sku}</span> · {s.name} — qty: {s.qty} (reorder at {s.reorder})
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab==="Stock"&&(
          <div>
            <div style={{display:"flex",gap:10,marginBottom:18}}>
              {["Add SKU","Stock Count","Transfer","Export"].map((a,i)=>(<button key={a} style={{background:i===0?C.accent:"transparent",border:`1px solid ${i===0?C.accent:C.border}`,color:i===0?"#000":C.soft,padding:"10px 18px",fontFamily:"inherit",fontSize:11,letterSpacing:1,cursor:"pointer",borderRadius:5,fontWeight:i===0?600:400}}>{a}</button>))}
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:"100px 1fr 100px 80px 80px 100px 80px",borderBottom:`1px solid ${C.border}`}}>
                {["SKU","Name","Category","Qty","Reorder","Warehouse","Demand"].map(h=>(<div key={h} style={{padding:"10px 14px",fontSize:9,letterSpacing:2,color:C.muted,textTransform:"uppercase"}}>{h}</div>))}
              </div>
              {STOCK.map((s,i)=>(<div key={s.sku} style={{display:"grid",gridTemplateColumns:"100px 1fr 100px 80px 80px 100px 80px",borderBottom:i<STOCK.length-1?`1px solid ${C.border}`:"none",alignItems:"center",background:s.qty<=s.reorder?"#FF475706":"transparent"}}>
                <div style={{padding:"13px 14px",fontSize:11,color:C.muted}}>{s.sku}</div>
                <div style={{padding:"13px 14px",fontSize:12,color:C.text}}>{s.name}</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.soft}}>{s.cat}</div>
                <div style={{padding:"13px 14px",fontSize:13,color:s.qty<=s.reorder?"#FF4757":C.text,fontWeight:s.qty<=s.reorder?600:400}}>{s.qty}</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.muted}}>{s.reorder}</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.soft}}>{s.warehouse}</div>
                <div style={{padding:"13px 14px"}}><span style={{fontSize:10,padding:"3px 6px",background:s.demand==="high"?"#FF475718":s.demand==="med"?C.accentDim:"#00DBA810",color:s.demand==="high"?"#FF4757":s.demand==="med"?C.accent:"#00DBA8",borderRadius:3}}>{s.demand}</span></div>
              </div>))}
            </div>
          </div>
        )}

        {tab==="Orders"&&(
          <div>
            <div style={{display:"flex",gap:10,marginBottom:18}}>
              {["Create PO","Auto-Reorder","Track Shipment","Supplier Portal"].map((a,i)=>(<button key={a} style={{background:i===0?C.accent:"transparent",border:`1px solid ${i===0?C.accent:C.border}`,color:i===0?"#000":C.soft,padding:"10px 18px",fontFamily:"inherit",fontSize:11,letterSpacing:1,cursor:"pointer",borderRadius:5,fontWeight:i===0?600:400}}>{a}</button>))}
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:"110px 1fr 80px 110px 100px 110px",borderBottom:`1px solid ${C.border}`}}>
                {["Order ID","Supplier","Items","Value","ETA","Status"].map(h=>(<div key={h} style={{padding:"10px 14px",fontSize:9,letterSpacing:2,color:C.muted,textTransform:"uppercase"}}>{h}</div>))}
              </div>
              {ORDERS.map((o,i)=>{const sc={transit:C.accent,processing:"#FFB800",confirmed:"#4F8EF7",delivered:"#00DBA8"};return(<div key={o.id} style={{display:"grid",gridTemplateColumns:"110px 1fr 80px 110px 100px 110px",borderBottom:i<ORDERS.length-1?`1px solid ${C.border}`:"none",alignItems:"center"}}>
                <div style={{padding:"13px 14px",fontSize:11,color:C.muted}}>{o.id}</div>
                <div style={{padding:"13px 14px",fontSize:12,color:C.text}}>{o.supplier}</div>
                <div style={{padding:"13px 14px",fontSize:12,color:C.soft}}>{o.items}</div>
                <div style={{padding:"13px 14px",fontSize:13,color:C.accent}}>RM {o.value.toLocaleString()}</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.soft}}>{o.eta}</div>
                <div style={{padding:"13px 14px"}}><span style={{fontSize:10,padding:"3px 8px",background:sc[o.status]+"18",color:sc[o.status],borderRadius:3}}>{o.status}</span></div>
              </div>)})}
            </div>
          </div>
        )}

        {tab==="Demand Forecast"&&(
          <div>
            <div style={{display:"flex",gap:10,marginBottom:20}}>
              <button onClick={generateForecast} disabled={generating} style={{background:C.accent,color:"#000",border:"none",padding:"11px 24px",fontFamily:"inherit",fontSize:11,letterSpacing:2,cursor:"pointer",borderRadius:5,fontWeight:600,textTransform:"uppercase",opacity:generating?0.6:1}}>{generating?"Generating...":"▶ Run AI Forecast"}</button>
            </div>
            {forecast?(
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:24}}>
                <div style={{fontSize:9,letterSpacing:3,color:C.accent,textTransform:"uppercase",marginBottom:14}}>AI-Generated 30-Day Demand Forecast</div>
                <div style={{fontSize:13,color:C.text,lineHeight:1.9,whiteSpace:"pre-wrap"}}>{forecast}</div>
              </div>
            ):(
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:40,textAlign:"center"}}>
                <div style={{fontSize:28,marginBottom:12,color:C.accent}}>◎</div>
                <div style={{fontSize:14,color:C.soft,marginBottom:6}}>AI-Powered Demand Forecasting</div>
                <div style={{fontSize:12,color:C.muted}}>Click "Run AI Forecast" to generate a 30-day demand analysis with reorder priorities</div>
              </div>
            )}
          </div>
        )}

        {tab==="AI Copilot"&&<AIChat/>}
      </div>

      <div style={{borderTop:`1px solid ${C.border}`,padding:"14px 32px",display:"flex",justifyContent:"space-between",background:C.shell}}>
        <div style={{fontSize:9,letterSpacing:2,color:C.muted}}>INVENTORY OS · EDISONTKP · ERPOS SUITE</div>
        <div style={{fontSize:9,letterSpacing:2,color:C.muted}}>DEMAND AI · MULTI-WAREHOUSE · REORDER AGENTS</div>
      </div>
    </div>
  );
}
