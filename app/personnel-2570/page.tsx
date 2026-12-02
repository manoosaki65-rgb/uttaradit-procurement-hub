"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Building2, Search, ShieldCheck, UserRound, UsersRound, X } from "lucide-react";
import styles from "./personnel.module.css";

type Staff = { name: string; position: string; workplace: string };
const DIRECTORY = "/personnel-2570-directory.json";

type CommitteeSet = { id: string; title: string; heading: string; members: Staff[]; creator?: string; createdAt?: string; updatedAt?: string };
const COMMITTEE_STORAGE = "personnel-2570-committee-sets-v1";
const CREATOR_STORAGE = COMMITTEE_STORAGE + "-creator";
function bangkokDay(value?: string | Date): string {
  if (!value) return "";
  const date = new Date(value instanceof Date ? value.getTime() : value);
  if (!Number.isFinite(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const get=(key:string)=>parts.find(p=>p.type===key)?.value||"";
  return get("year")+"-"+get("month")+"-"+get("day");
}
function committeeDateLabel(value?:string):string {
  if(!value || !bangkokDay(value)) return "ไม่ทราบวันที่สร้าง";
  return new Intl.DateTimeFormat("th-TH-u-nu-latn",{timeZone:"Asia/Bangkok",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(value));
}
const roles = ["ประธานกรรมการ", "กรรมการ คนที่ 1", "กรรมการ คนที่ 2"];
const committeeHeadings = ["คณะกรรมการตรวจรับพัสดุ", "คณะกรรมการกำหนด Spec.", "คณะกรรมการผู้พิจารณาผล", "ผู้ควบคุมงาน"];
const staffKey = (p: Staff) => JSON.stringify([p.name,p.position,p.workplace]);
const htmlText = (value: string) => value.replace(/[&<>"']/g, c => (({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"} as Record<string, string>)[c] || c));
function printCommittees(items: CommitteeSet[], compact: boolean) {
  if (!items.length) return;
  const win = window.open("", "_blank", "width=850,height=900");
  if (!win) { window.alert("กรุณาอนุญาตหน้าต่างพิมพ์"); return; }
  const label = (item: CommitteeSet) => compact
    ? '<article class="label"><header>'+htmlText(item.heading)+'</header><div class="job"><span>รายการ: '+htmlText(item.title)+'</span></div>'+item.members.map((p,i)=>'<div class="line">'+(i+1)+'. '+htmlText(p.name)+'</div>').join("")+'</article>'
    : '<article class="full"><h1>'+htmlText(item.heading)+'</h1><p>'+htmlText(item.title)+'</p><table><thead><tr><th>ลำดับ</th><th>ชื่อ–นามสกุล</th><th>ตำแหน่ง</th><th>หน่วยงาน</th></tr></thead><tbody>'+item.members.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+htmlText(p.name)+'</td><td>'+htmlText(p.position)+'</td><td>'+htmlText(p.workplace)+'</td></tr>').join("")+'</tbody></table></article>';
  const groups = compact ? Array.from({length:Math.ceil(items.length/12)},(_,i)=>items.slice(i*12,i*12+12)) : items.map(item=>[item]);
  const pages = groups.map(group=>'<section class="sheet '+(compact?'compact':'large')+'">'+group.map(label).join("")+'</section>').join("");
  win.document.open();
  win.document.write('<!doctype html><html lang="th"><head><meta charset="utf-8"><title>พิมพ์รายชื่อ คกก.</title><style>@page{size:A4 portrait;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:"TH SarabunPSK","Sarabun","Noto Sans Thai",sans-serif;color:#000}.sheet{width:190mm;break-after:page;page-break-after:always}.sheet:last-child{break-after:auto;page-break-after:auto}.compact{display:grid;grid-template-columns:repeat(2,95mm);grid-auto-rows:45mm;align-content:start}.label{border:1px solid #555;overflow:hidden;display:flex;flex-direction:column;break-inside:avoid}.label header{font-size:13pt;font-weight:bold;text-align:center;border-bottom:1px solid #555;height:7mm;flex-shrink:0;display:flex;align-items:center;justify-content:center;padding:.5mm 2mm;line-height:1.05}.job{height:13mm;flex-shrink:0;display:flex;align-items:center;border-bottom:1px solid #999;padding:.7mm 2mm;font-size:12pt;line-height:1.1;overflow-wrap:anywhere}.job span{display:block;width:100%}.line{font-size:13pt;flex:1;min-height:0;display:flex;align-items:center;border-bottom:1px solid #999;padding:.5mm 2mm;line-height:1.05;overflow-wrap:anywhere}.line:last-child{border-bottom:0}.full{padding:8mm 0}.full h1{text-align:center;font-size:20pt}.full p{font-size:16pt}.full table{width:100%;border-collapse:collapse;font-size:16pt}.full th,.full td{border:1px solid #555;padding:3mm;text-align:left;vertical-align:top}@media screen{body{background:#e6eaf0;padding:12px}.sheet{background:white;margin:0 auto 12px;padding:0}.print{position:sticky;top:0;display:block;margin:0 auto 12px;padding:9px 20px}}@media print{.print{display:none}}</style></head><body><button class="print" onclick="window.print()">พิมพ์ / บันทึก PDF</button>'+pages+'</body></html>');
  win.document.close();
  const fitLabels = () => {
    let overflow = false;
    win.document.querySelectorAll<HTMLElement>(".job").forEach(box => {
      const label = box.querySelector<HTMLElement>("span");
      if (!label) return;
      let size = 12;
      label.style.fontSize = size + "pt";
      const available = box.clientHeight - 6;
      while (label.scrollHeight > available && size > 9) {
        size -= 0.5;
        label.style.fontSize = size + "pt";
      }
      if (label.scrollHeight > available) overflow = true;
    });
    return !overflow;
  };
  if (compact) {
    const printButton = win.document.querySelector<HTMLButtonElement>(".print");
    if (printButton) {
      printButton.onclick = () => {
        if (!fitLabels()) { win.alert("ชื่อรายการบางชุดยาวเกินพื้นที่ป้าย กรุณาย่อชื่อรายการหรือพิมพ์แบบ A4 เต็ม"); return; }
        win.print();
      };
    }
    void win.document.fonts.ready.then(fitLabels);
  }
  win.focus();
}


type ChecklistType = "small" | "medium" | "bid" | "construction";
const checklistTypes: {value:ChecklistType;label:string}[] = [
 {value:"small",label:"1. Checklist ไม่เกิน 1 แสนบาท"},
 {value:"medium",label:"2. Checklist เกิน 1 แสนบาท ถึง 5 แสนบาท"},
 {value:"bid",label:"3. Checklist เกิน 5 แสนบาท (e-bid)"},
 {value:"construction",label:"4. Checklist เกิน 5 แสนบาท (e-bid) งานก่อสร้าง"}
];
type ChecklistSlot = {key:string;label:string;count:number};
function checklistSlots(type:ChecklistType):ChecklistSlot[] {
 const count=type==="small"?1:3;
 const high=type==="bid"||type==="construction";
 return [{key:"spec",label:high?"รายชื่อคณะกรรมการกำหนด Spec.":"รายชื่อผู้กำหนด Spec.",count},...(high?[{key:"review",label:"รายชื่อคณะกรรมการผู้พิจารณาผล",count:3}]:[]),{key:"inspection",label:high?"รายชื่อคณะกรรมการตรวจรับพัสดุ":"คณะกรรมการตรวจรับพัสดุ",count},...(type==="construction"?[{key:"supervision",label:"รายชื่อผู้ควบคุมงาน",count:2}]:[])];
}
function printChecklist(type:ChecklistType,title:string,unit:string,plan:string,checks:number[],groups:Record<string,Staff[]>) {
 const high=type==="bid"||type==="construction";
 const docs=[
 high?"Tracking พัสดุ (บันทึกขออนุมัติจัดซื้อ/จัดจ้าง) พร้อมลงนามหัวหน้าหน่วยงานและผู้ตรวจสอบ":"ใบตรวจสอบความจำเป็น (บันทึกขออนุมัติจัดซื้อ/จัดจ้าง) พร้อมลงนามหัวหน้าหน่วยงาน",
 high?"สำเนาแผนโครงการหรือแหล่งเงินอื่นๆ (ทำเครื่องหมายดอกจันทร์หรือไฮไลท์ รายการที่จะซื้อ)":"สำเนาแผน (ทำเครื่องหมายดอกจันทร์ หรือไฮไลท์ รายการที่จะซื้อ)",
 "รหัสสินค้ามีครบทุกรายการที่ขอซื้อ กรณีไม่มีรหัส (เป็นรายการใหม่) ต้องผ่านขั้นตอนการอนุมัติซื้อจาก ผอ.",
 "ใบเสนอราคา (พร้อมคู่เทียบ) กรณีไม่มีคู่เทียบ ให้ทางผู้ขายทำหนังสือรับรองว่าเป็นผู้แทนเพียงผู้เดียว",
 "สเปค (ทางหน่วยงานผู้ขอซื้อต้องมีไฟล์เวิร์ดไว้ให้ กรณีเป็นสินค้าใหม่ไม่เคยซื้อมาก่อนบันทึกเป็นไฟล์ชื่อ (รหัสวัสดุ หรือชื่อวัสดุ))",
 "รายชื่อกรรมการผู้กำหนดสเปค และผู้ตรวจรับแนบมาครบถ้วน",
 "ชื่อสินค้าที่ขอซื้อต้องตรงกับแผน หากไม่ตรงต้องแก้ไข"
 ];
 const tick=(value:boolean)=>'<span class="tick">'+(value?'✓':'')+'</span>';
 const sections=checklistSlots(type).map((slot,i)=>{
 const rows=Array.from({length:slot.count},(_,j)=>{
 const person=groups[slot.key]?.[j];
 const role=slot.key==="supervision"||slot.count===1?"":j===0?" (ประธาน)":" (กรรมการ)";
 return '<div class="person">'+(slot.count>1?(i+1)+'.'+(j+1)+' ':'')+'ชื่อ-สกุล <span class="filled name">'+htmlText(person?.name||"")+'</span> ตำแหน่ง <span class="filled position">'+htmlText(person?.position||"")+'</span>'+role+'</div>';
 }).join("");
 return '<section class="group"><div class="groupTitle"><span>'+(i+1)+'. '+htmlText(slot.label)+'</span><span>จำนวน '+slot.count+' คน</span></div>'+rows+'</section>';
 }).join("");
 const threshold=type==="small"?"กรณีวงเงินไม่เกิน 1 แสนบาท":type==="medium"?"กรณีวงเงินเกิน 1 แสนบาทขึ้นไป":"กรณีวงเงินเกิน 5 แสนบาทขึ้นไป";
 const win=window.open("","_blank","width=850,height=1000");
 if(!win){window.alert("กรุณาอนุญาตหน้าต่างพิมพ์");return;}
 win.document.open();
 win.document.write('<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Checklist '+htmlText(title)+'</title><style>@page{size:A4 portrait;margin:14mm 12mm}*{box-sizing:border-box}body{margin:0;color:#000;font-family:"TH SarabunPSK","TH Sarabun New","Sarabun",sans-serif;font-size:16pt;line-height:1.2}main{max-width:186mm;margin:auto}.heading{text-align:center;font-weight:bold;margin-bottom:5mm;font-size:17pt}.checklist{border:1px solid #000;padding:3mm 3mm;margin-bottom:4mm}.plan{text-align:center;margin-bottom:2mm}.tick{display:inline-flex;justify-content:center;align-items:center;width:3.4mm;height:3.4mm;border:1px solid #000;margin-right:2mm;font-size:11pt;vertical-align:middle}.doc{display:flex;align-items:baseline;gap:1mm;margin:1mm 0}.doc .tick{flex-shrink:0}.unit,.jobline{margin:1.5mm 0}.filled{border-bottom:1px dotted #555;display:inline;overflow-wrap:anywhere}.name{display:inline-block;min-width:55mm}.position{display:inline-block;min-width:38mm}.groupTitle{display:flex;justify-content:space-between;font-weight:600;margin:2mm 0}.group{margin:3mm 0;break-inside:avoid}.person{margin:1.8mm 0;line-height:1.3}.threshold{font-weight:bold;text-decoration:underline;margin-top:3mm}.note{margin-top:4mm}.print{display:block;margin:0 auto 10px;padding:8px 16px}@media screen{body{background:#e5e9ef;padding:12px}main{background:#fff;padding:12mm;max-width:210mm;min-height:297mm;box-shadow:0 1px 6px #aaa}}@media print{.print{display:none}}</style></head><body><button class="print" onclick="window.print()">พิมพ์ / บันทึก PDF</button><main><div class="heading">แนวทางการปฏิบัติตามพระราชบัญญัติฯและระเบียบพัสดุ พ.ศ.2560<br>เอกสารประกอบในการขอจัดซื้อ/จัดจ้าง</div><div class="checklist"><div class="plan">'+tick(plan==="yes")+'ซื้อตามแผน &nbsp;&nbsp;&nbsp; '+tick(plan==="no")+'ซื้อไม่มีแผน</div>'+docs.map((d,i)=>'<div class="doc">'+tick(checks.includes(i+1))+'<span>'+(i+1)+'. '+htmlText(d)+'</span></div>').join("")+'</div><div class="unit">ชื่อหน่วยงาน <span class="filled">'+htmlText(unit||"................................................................................................")+'</span></div><div class="jobline">รายการ <span class="filled">'+htmlText(title)+'</span></div><div class="threshold">'+threshold+'</div>'+sections+(high?'<div class="note">หมายเหตุ<br>– รายชื่อคณะกรรมการชุดที่ 2 ต้องไม่ซ้ำกับชุดที่ 3</div>':'')+'</main></body></html>');
 win.document.close();win.focus();
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 190) : "";
}
function parseStaff(input: unknown): Staff[] {
  if (!Array.isArray(input) || input.length > 10000) throw new Error("รูปแบบข้อมูลไม่ถูกต้อง");
  return input.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("รายการบุคลากรไม่ถูกต้อง");
    const row = entry as Record<string, unknown>;
    const name = clean(row.name), position = clean(row.position), workplace = clean(row.workplace);
    if (!name || !position || !workplace || Object.keys(row).some(k => !["name", "position", "workplace"].includes(k))) {
      throw new Error("รายการบุคลากรมีข้อมูลผิดรูปแบบ");
    }
    return { name, position, workplace };
  });
}
function key(value: string): string {
  return value.toLocaleLowerCase("th").replace(/\s+/g, "").trim();
}

export default function Personnel2570() {
  const [records, setRecords] = useState<Staff[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [workplace, setWorkplace] = useState("");

  const [committeeMode,setCommitteeMode] = useState<"create"|"register"|"print"|"checklist"|null>(null);
  const [committeeSets,setCommitteeSets] = useState<CommitteeSet[]>([]);
  const [selected,setSelected] = useState<string[]>([]);
  const [job,setJob] = useState("");
  const [creator,setCreator] = useState("");
  const [rememberedCreator,setRememberedCreator] = useState("");
  const [dateFilter,setDateFilter] = useState("");
  const [creatorFilter,setCreatorFilter] = useState("");
  const [heading,setHeading] = useState("คณะกรรมการตรวจรับพัสดุ");
  const [members,setMembers] = useState<(Staff|null)[]>([null,null,null]);
  const [memberQueries,setMemberQueries] = useState(["","",""]);
  const [editing,setEditing] = useState<string|null>(null);
  const [committeeMessage,setCommitteeMessage] = useState("");
  const [memberCount,setMemberCount] = useState(3);
  const [checklistType,setChecklistType] = useState<ChecklistType|null>(null);
  const [checklistSetIds,setChecklistSetIds] = useState<Record<string,string>>({});
  function matchesSlot(item:CommitteeSet,slot:ChecklistSlot) {
    return item.members.length===slot.count && (slot.key==="spec"?/spec|กำหนด/i.test(item.heading):slot.key==="review"?item.heading.includes("พิจารณาผล"):slot.key==="inspection"?item.heading.includes("ตรวจรับ"):item.heading.includes("ควบคุมงาน"));
  }
  function openChecklist() {
    setChecklistType(null);setChecklistSetIds({});setCommitteeMessage("");setCommitteeMode("checklist");
  }
  function chooseChecklist(type:ChecklistType|null) {
    setChecklistType(type);setCommitteeMessage("");
    const ids:Record<string,string>={};
    if(type) for(const slot of checklistSlots(type)) {
      const match=chosenSets.find(item=>matchesSlot(item,slot));
      if(match) ids[slot.key]=match.id;
    }
    setChecklistSetIds(ids);
  }
  function submitChecklist() {
    if(!checklistType) return;
    const groups:Record<string,Staff[]>={};
    const entries:CommitteeSet[]=[];
    for(const slot of checklistSlots(checklistType)) {
      const entry=committeeSets.find(item=>item.id===checklistSetIds[slot.key]&&matchesSlot(item,slot));
      groups[slot.key]=entry?.members||[];
      if(entry)entries.push(entry);
    }
    if(!entries.length){setCommitteeMessage("เลือกชุดกรรมการที่ต้องการพิมพ์");return;}
    if(new Set(entries.map(e=>e.title.trim())).size>1){setCommitteeMessage("กรุณาเลือกชุดของรายการเดียวกัน");return;}
    if(groups.review?.some(p=>groups.inspection?.some(q=>staffKey(p)===staffKey(q)))){setCommitteeMessage("ชุดพิจารณาผลต้องไม่ซ้ำกับชุดตรวจรับ");return;}
    setCommitteeMessage("");printChecklist(checklistType,entries[0].title,"","",[],groups);
  }

  useEffect(()=>{
    try {
      const lastCreator=localStorage.getItem(CREATOR_STORAGE)||"";
      setRememberedCreator(lastCreator);setCreator(lastCreator);
      const raw = localStorage.getItem(COMMITTEE_STORAGE);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const valid:CommitteeSet[] = list.filter((x: CommitteeSet)=>x && typeof x.id==="string" && typeof x.title==="string" && typeof x.heading==="string" && Array.isArray(x.members) && x.members.length>=1 && x.members.length<=3 && x.members.every(p=>p && typeof p.name==="string" && typeof p.position==="string" && typeof p.workplace==="string"));
          setCommitteeSets(valid);
          if(valid.length) {
            let lastId:string|null=null;
            try {lastId=localStorage.getItem(COMMITTEE_STORAGE+"-last");}catch{}
            const last=valid.find(x=>x.id===lastId)||valid[valid.length-1];
            setSelected([last.id]);setCommitteeMode("register");
          }
        }
      }
    } catch { setCommitteeMessage("ไม่สามารถอ่านทะเบียนในเครื่องนี้ได้"); }
  },[]);
  function persistCommittee(next: CommitteeSet[]) {
    try { localStorage.setItem(COMMITTEE_STORAGE,JSON.stringify(next)); setCommitteeSets(next); return true; }
    catch { setCommitteeMessage("บันทึกไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บของเบราว์เซอร์"); return false; }
  }
  function newCommittee() { setCreator(rememberedCreator);setMemberCount(3);setJob("");setHeading("คณะกรรมการตรวจรับพัสดุ");setMembers([null,null,null]);setMemberQueries(["","",""]);setEditing(null);setCommitteeMessage("");setCommitteeMode("create"); }
  function editCommittee(item: CommitteeSet) {setCreator(typeof item.creator==="string"?item.creator:"");setMemberCount(item.members.length);setJob(item.title);setHeading(item.heading);setMembers([...item.members,...Array.from({length:3-item.members.length},()=>null)]);setMemberQueries([...item.members.map(p=>p.name),...Array.from({length:3-item.members.length},()=>"")]);setEditing(item.id);setCommitteeMessage("");setCommitteeMode("create");}
  function reuseCommittee(item: CommitteeSet) {
    setCreator(rememberedCreator);
    setMemberCount(item.members.length);
    setJob(item.title);
    setHeading(item.heading);
    setMembers([...item.members,...Array.from({length:3-item.members.length},()=>null)]);
    setMemberQueries([...item.members.map(p=>p.name),...Array.from({length:3-item.members.length},()=>"")]);
    setEditing(null);
    setCommitteeMessage("นำรายชื่อชุดเดิมมาแล้ว เปลี่ยนชื่อรายการแล้วบันทึกเป็นชุดใหม่ได้เลย");
    setCommitteeMode("create");
    requestAnimationFrame(()=>{
      const input=document.getElementById("committee-job") as HTMLInputElement|null;
      input?.focus();input?.select();
    });
  }
  function saveCommittee() {
    if (!job.trim()) {setCommitteeMessage("ยังไม่ได้กรอกชื่องาน / รายการ");document.getElementById("committee-job")?.focus();return;}
    if (!heading.trim()) {setCommitteeMessage("ยังไม่ได้กรอกหัวข้อที่พิมพ์ติดหน้าแฟ้ม");document.getElementById("committee-heading")?.focus();return;}
    const missing = members.slice(0,memberCount).findIndex(p=>!p);
    if (missing!==-1) {setCommitteeMessage("ยังไม่ได้เลือกรายชื่อ: "+roles[missing]);document.getElementById("committee-member-"+missing)?.focus();return;}
    const chosen = members.slice(0,memberCount).filter((p):p is Staff=>p!==null);
    if (new Set(chosen.map(staffKey)).size!==memberCount) {setCommitteeMessage("รายชื่อกรรมการต้องไม่ซ้ำกัน");return;}
    const previous=editing?committeeSets.find(p=>p.id===editing):undefined;
    const now=new Date().toISOString();
    const item: CommitteeSet = {id:editing || (typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),title:job.trim(),heading:heading.trim(),members:chosen,creator:creator.trim(),createdAt:previous?previous.createdAt:now,updatedAt:now};
    const next = editing ? committeeSets.map(p=>p.id===editing?item:p) : [...committeeSets,item];
    if (persistCommittee(next)) {try{localStorage.setItem(COMMITTEE_STORAGE+"-last",item.id);if(!editing&&creator.trim())localStorage.setItem(CREATOR_STORAGE,creator.trim());}catch{}if(!editing&&creator.trim())setRememberedCreator(creator.trim());setDateFilter("");setCreatorFilter("");setSelected(old=>Array.from(new Set([...old,item.id])));setCommitteeMessage("บันทึกชุดเรียบร้อย");setCommitteeMode("register");requestAnimationFrame(()=>document.getElementById("committee-panel")?.scrollIntoView({block:"start",behavior:"smooth"}));}
  }
  const chosenSets = committeeSets.filter(p=>selected.includes(p.id));
  const todayDay=bangkokDay(new Date());
  const todaySets=committeeSets.filter(p=>bangkokDay(p.createdAt)===todayDay);
  const knownCreators=Array.from(new Set(committeeSets.map(p=>typeof p.creator==="string"?p.creator.trim():"").filter(Boolean))).sort((a,b)=>a.localeCompare(b,"th"));
  const visibleSets=committeeSets.filter(p=>(!dateFilter||(dateFilter==="unknown"?!bangkokDay(p.createdAt):bangkokDay(p.createdAt)===dateFilter))&&(!creatorFilter||(creatorFilter==="__unknown__"?!p.creator:p.creator===creatorFilter))).slice().reverse();

  useEffect(() => {
    const controller = new AbortController();
    fetch(DIRECTORY, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Directory unavailable");
        return response.json();
      })
      .then(data => {
        if (controller.signal.aborted) return;
        const staff = parseStaff(data);
        if (!staff.length) throw new Error("Directory is empty");
        setRecords(staff);
        setStatus("ready");
      })
      .catch(error => {
        if (!controller.signal.aborted && error?.name !== "AbortError") setStatus("error");
      });
    return () => controller.abort();
  }, []);
  const workplaces = useMemo(() => Array.from(new Set(records.map(r => r.workplace))).sort((a,b) => a.localeCompare(b,"th")), [records]);
  const matches = useMemo(() => {
    const q = key(query);
    if (!q) return [];
    return records.filter(r => (!workplace || r.workplace === workplace) &&
      key(r.name + " " + r.position + " " + r.workplace).includes(q)).sort((a,b) => a.name.localeCompare(b.name,"th"));
  }, [records, query, workplace]);
  const shown = matches.slice(0, 150);
  return <main className={styles.page}>
    <div className={styles.container}>
      <nav className={styles.breadcrumb}>
        <a href="/"><ArrowLeft size={16} /> กลับหน้ารวมงานพัสดุ</a>
        <a href="/telephone/">สมุดโทรศัพท์ภายใน</a>
      </nav>
      <header className={styles.hero}>
        <div className={styles.heroBody}>
          <span className={styles.eyebrow}><UsersRound size={17} /> PERSONNEL DIRECTORY 2570</span>
          <h1>รายชื่อบุคลากร <span>ปี 2570</span></h1>
          <p>โรงพยาบาลอุตรดิตถ์ · ค้นหาชื่อ–นามสกุล ตำแหน่ง และหน่วยงานที่ปฏิบัติงาน</p>
          <div className={styles.heroTags}>
            <span><Search size={15} /> ค้นหาอัตโนมัติ ไม่ต้องกด Enter</span>
            <span><ShieldCheck size={15} /> แสดงเฉพาะ 3 ข้อมูลที่กำหนด</span>
          </div>

          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:15}}>
            <button type="button" className={styles.secondary} onClick={newCommittee}>สร้างชุด คกก.</button>
            <button type="button" className={styles.secondary} onClick={()=>{setCommitteeMessage("");setCommitteeMode("register");}}>ทะเบียนชุด คกก. ({committeeSets.length})</button>
            <button type="button" className={styles.secondary} onClick={()=>{setCommitteeMessage("");setCommitteeMode("print");}}>พิมพ์รายชื่อ</button>
          </div>
        </div>
        <div className={styles.heroIcon}><UsersRound size={86} strokeWidth={1.3} /></div>
      </header>


      {committeeMode && <section id="committee-panel" className={styles.searchBox} style={{margin:"20px 0"}}>
        <div className={styles.actions} style={{justifyContent:"space-between",marginBottom:15}}>
          <h2 style={{fontSize:18,color:"#194f78",fontWeight:800}}>{committeeMode==="create"?"สร้างชุด คกก.":committeeMode==="print"?"เลือกชุดสำหรับพิมพ์":committeeMode==="checklist"?"เลือกแบบ Checklist A4":"ทะเบียนชุด คกก."}</h2>
          <button type="button" className={styles.secondary} onClick={()=>setCommitteeMode(null)}>ปิด</button>
        </div>
        <p className={styles.hint}>ทะเบียนเก็บเฉพาะในเบราว์เซอร์เครื่องนี้ ไม่ใช่ทะเบียนกลาง และไม่เผยแพร่ข้อมูลชุดกรรมการขึ้นเซิร์ฟเวอร์</p>{committeeMode==="create" && committeeSets.length>0 && <div className={styles.actions} style={{marginTop:8}}><button type="button" className={styles.secondary} onClick={()=>{setCommitteeMessage("");setCommitteeMode("register");}}>เปิดชุดที่บันทึกไว้ ({committeeSets.length})</button><button type="button" className={styles.secondary} onClick={()=>{const latest=committeeSets.find(x=>selected.includes(x.id))||committeeSets[committeeSets.length-1];if(latest)reuseCommittee(latest);}}>ใช้ชุดล่าสุดซ้ำ</button></div>}
        {committeeMessage && <p role="status" className={styles.notice}>{committeeMessage}</p>}
        {committeeMode==="create" ? <>
          <label htmlFor="committee-creator" style={{marginTop:15}}>ชื่อผู้จัดทำ</label>
          <div className={styles.searchInput}><input id="committee-creator" list="committee-creator-list" value={creator} onChange={e=>setCreator(e.target.value)} maxLength={150} placeholder="พิมพ์ชื่อผู้จัดทำ (จำไว้สำหรับชุดถัดไป)" autoComplete="off"/></div>
          <datalist id="committee-creator-list">{knownCreators.map(name=><option key={name} value={name}/>)}</datalist>
          <label htmlFor="committee-job" style={{marginTop:15}}>ชื่องาน / รายการ</label>
          <div className={styles.searchInput}><input id="committee-job" value={job} onChange={e=>setJob(e.target.value)} placeholder="ระบุชื่องานจัดซื้อจัดจ้าง"/></div>
          <label style={{marginTop:15}}>ประเภทชุด คกก.</label>
          <div className={styles.actions} role="group" aria-label="ประเภทชุด คกก.">
            {committeeHeadings.map(value=><button key={value} type="button" aria-pressed={heading===value} className={heading===value?styles.primary:styles.secondary} onClick={()=>{setHeading(value);if(value==="ผู้ควบคุมงาน")setMemberCount(2);}}>{value}</button>)}
          </div>
          <label htmlFor="committee-heading" style={{marginTop:15}}>หัวข้อที่พิมพ์ติดหน้าแฟ้ม</label>
          <div className={styles.searchInput}><input id="committee-heading" list="committee-headings" value={heading} onChange={e=>setHeading(e.target.value)}/></div>
          <datalist id="committee-headings"><option value="คณะกรรมการตรวจรับพัสดุ"/><option value="คณะกรรมการกำหนด Spec."/><option value="รายงานผลกำหนด SPEC."/><option value="เสนอ..."/></datalist>
          <label style={{marginTop:15}}>จำนวนบุคลากร</label><div className={styles.actions}>{[1,2,3].map(n=><button type="button" key={n} aria-pressed={memberCount===n} className={memberCount===n?styles.primary:styles.secondary} onClick={()=>setMemberCount(n)}>{n} คน</button>)}</div>
          {roles.slice(0,memberCount).map((role,i)=>{
            const q=key(memberQueries[i]);
            const options=q&&!members[i]?records.filter(p=>key(p.name+" "+p.position+" "+p.workplace).includes(q)&&!members.slice(0,memberCount).some(m=>m&&staffKey(m)===staffKey(p))).slice(0,12):[];
            return <div key={role} style={{marginTop:18}}>
              <label htmlFor={"committee-member-"+i}>{i+1}. {heading.includes("ควบคุมงาน")?"ผู้ควบคุมงาน":memberCount===1?"ผู้รับผิดชอบ":role}</label>
              <div className={styles.searchInput}><Search size={18}/><input id={"committee-member-"+i} autoComplete="off" disabled={status!=="ready"} value={memberQueries[i]} onChange={e=>{setMemberQueries(old=>old.map((v,j)=>j===i?e.target.value:v));setMembers(old=>old.map((v,j)=>j===i?null:v));}} placeholder="ค้นหาชื่อ–นามสกุล"/></div>
              {members[i] && <p style={{color:"#277a58",fontSize:13,margin:"5px 0"}}>{members[i]?.position} · {members[i]?.workplace}</p>}
              {options.map((p,j)=><button type="button" key={staffKey(p)+j} style={{display:"block",width:"100%",textAlign:"left",borderBottom:"1px solid #dce8ef",padding:9,background:"white",cursor:"pointer"}} onClick={()=>{setMembers(old=>old.map((v,k)=>k===i?p:v));setMemberQueries(old=>old.map((v,k)=>k===i?p.name:v));}}><strong>{p.name}</strong><span style={{display:"block",fontSize:12,color:"#657e92"}}>{p.position} · {p.workplace}</span></button>)}
              {q&&!members[i]&&!options.length&&status==="ready"&&<p className={styles.hint}>ไม่พบรายชื่อที่ยังไม่ได้เลือก</p>}
            </div>;
          })}
          {committeeMessage && <p role="alert" className={styles.error} style={{marginTop:14}}>{committeeMessage}</p>}
          <p className={styles.hint}>เลือกแล้ว {members.slice(0,memberCount).filter(Boolean).length}/{memberCount} คน · {job.trim()?"ระบุชื่องานแล้ว":"ยังไม่ได้ระบุชื่องาน"}</p>
          <div className={styles.actions} style={{marginTop:18}}><button className={styles.primary} type="button" onClick={saveCommittee}>{editing?"บันทึกการแก้ไข":"บันทึกชุดใหม่"}</button><button type="button" className={styles.secondary} onClick={()=>setCommitteeMode("register")}>ยกเลิก</button></div>

        </> : committeeMode==="checklist" ? <>
          <div className={styles.actions} style={{margin:"12px 0"}}>{checklistTypes.map(t=><button key={t.value} type="button" className={checklistType===t.value?styles.primary:styles.secondary} onClick={()=>chooseChecklist(t.value)}>{t.label}</button>)}</div>
          {checklistType && <>
            {checklistSlots(checklistType).map(slot=><div key={slot.key} style={{margin:"12px 0"}}>
              <label htmlFor={"slot-"+slot.key}>{slot.label}</label>
              <select id={"slot-"+slot.key} value={checklistSetIds[slot.key]||""} onChange={e=>setChecklistSetIds(old=>({...old,[slot.key]:e.target.value}))} style={{width:"100%",padding:10,border:"1px solid #cbd5e1",borderRadius:8}}>
                <option value="">-- เว้นว่าง --</option>
                {committeeSets.filter(item=>matchesSlot(item,slot)).map(item=><option key={item.id} value={item.id}>{item.title} · {item.members.map(p=>p.name).join(" / ")}</option>)}
              </select>
            </div>)}
            {committeeMessage&&<p className={styles.error} role="alert">{committeeMessage}</p>}
            <button type="button" className={styles.primary} onClick={submitChecklist}>พิมพ์ Checklist A4</button>
          </>}
        </> : <>
          <div className={styles.actions} style={{margin:"14px 0",alignItems:"center"}}>
            <strong>วันนี้ {todaySets.length} ชุด · สะสม {committeeSets.length} ชุด</strong>
            <button type="button" className={!dateFilter?styles.primary:styles.secondary} onClick={()=>setDateFilter("")}>ทุกวัน</button>
            <button type="button" className={dateFilter===todayDay?styles.primary:styles.secondary} onClick={()=>setDateFilter(todayDay)}>วันนี้</button>
            <button type="button" className={dateFilter==="unknown"?styles.primary:styles.secondary} onClick={()=>setDateFilter("unknown")}>ชุดเดิมไม่ทราบวันที่</button>
            <input type="date" aria-label="ค้นหาวันที่สร้าง" value={dateFilter==="unknown"?"":dateFilter} onChange={e=>setDateFilter(e.target.value)} style={{padding:8,border:"1px solid #cbd5e1",borderRadius:8}}/>
            <select aria-label="กรองผู้จัดทำ" value={creatorFilter} onChange={e=>setCreatorFilter(e.target.value)} style={{padding:8,border:"1px solid #cbd5e1",borderRadius:8}}><option value="">ผู้จัดทำทุกคน</option><option value="__unknown__">ไม่ระบุผู้จัดทำ</option>{knownCreators.map(name=><option key={name} value={name}>{name}</option>)}</select>
          </div>
          <div className={styles.actions} style={{margin:"15px 0"}}>
            <button type="button" className={styles.secondary} onClick={newCommittee}>+ สร้างชุด</button>
            <button type="button" className={styles.secondary} onClick={()=>setSelected(old=>Array.from(new Set([...old,...visibleSets.map(p=>p.id)])))}>เลือกทั้งหมดที่แสดง</button>
            <button type="button" className={styles.secondary} onClick={()=>setSelected([])}>ล้างการเลือก</button>
            <button type="button" className={styles.primary} disabled={!chosenSets.length} onClick={()=>printCommittees(chosenSets,true)}>พิมพ์แบบย่อ A4 (12 ชุด/หน้า)</button>
            <button type="button" className={styles.secondary} onClick={openChecklist}>พิมพ์ Checklist A4 (เลือกแบบฟอร์ม)</button>
          </div>
          <p className={styles.hint}>เลือก {chosenSets.length} ชุด · แบบย่อ {Math.ceil(chosenSets.length/12)} หน้า A4 · 2 คอลัมน์ × 6 แถว · ป้าย 95 × 45 มม. · พิมพ์ขนาดจริง 100% ปิดหัวและท้ายกระดาษ</p>
          {!committeeSets.length?<p className={styles.hint}>ยังไม่มีชุดกรรมการ กรุณาสร้างชุดก่อน</p>:<div className={styles.tableScroll}><table><thead><tr><th>เลือก</th><th>วันที่สร้าง</th><th>ผู้จัดทำ</th><th>ชื่องาน / หัวข้อ</th><th>รายชื่อกรรมการ</th><th>จัดการ</th></tr></thead><tbody>{visibleSets.length===0&&<tr><td colSpan={6}>ไม่พบรายการตามตัวกรอง</td></tr>}{visibleSets.map(item=><tr key={item.id}><td><input type="checkbox" aria-label={"เลือก "+item.title} checked={selected.includes(item.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/></td><td>{committeeDateLabel(item.createdAt)}</td><td>{typeof item.creator==="string"&&item.creator.trim()?item.creator:"ไม่ระบุ"}</td><td><strong>{item.title}</strong><div>{item.heading}</div></td><td>{item.members.map((p,i)=><div key={i}>{i+1}. {p.name}</div>)}</td><td><button type="button" className={styles.secondary} onClick={()=>editCommittee(item)}>แก้ไข</button> <button type="button" className={styles.primary} onClick={()=>reuseCommittee(item)}>ใช้ชุดนี้ซ้ำ</button> <button type="button" className={styles.secondary} onClick={()=>{if(window.confirm("ลบชุดนี้จากเครื่องนี้หรือไม่?")&&persistCommittee(committeeSets.filter(p=>p.id!==item.id)))setSelected(old=>old.filter(id=>id!==item.id));}}>ลบ</button></td></tr>)}</tbody></table></div>}
        </>}
      </section>}

      <section className={styles.notice}>
        <ShieldCheck size={20} />
        <div><strong>สมุดรายชื่อบุคลากรสำหรับค้นหา</strong>
          <p>ทุกคนสามารถค้นหาได้โดยไม่ต้องเข้าสู่ระบบ แสดงเฉพาะชื่อ–นามสกุล ตำแหน่ง และหน่วยงาน · ไม่เผยแพร่เลขบัตรประชาชน วันเกิด และข้อมูลอื่นจากไฟล์ต้นฉบับ</p>
        </div>
      </section>

      <section className={styles.searchBox}>
        <label htmlFor="staff-query">ค้นหาบุคลากร</label>
        <div className={styles.searchRow}>
          <div className={styles.searchInput}>
            <Search size={21} />
            <input id="staff-query" value={query} onChange={e => setQuery(e.target.value)}
              disabled={status !== "ready"}
              placeholder={status === "loading" ? "กำลังโหลดรายชื่อ…" : "พิมพ์ชื่อ–นามสกุล ตำแหน่ง หรือหน่วยงาน"}
              autoComplete="off" />
            {query && <button aria-label="ล้างคำค้นหา" onClick={() => setQuery("")}><X size={17} /></button>}
          </div>
          <select value={workplace} onChange={e => setWorkplace(e.target.value)} disabled={status !== "ready"} aria-label="เลือกหน่วยงาน">
            <option value="">ทุกหน่วยงาน</option>
            {workplaces.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <p className={styles.hint}>เริ่มพิมพ์ชื่อเพื่อแสดงผลทันที · เปิดได้จากทุกเครื่องโดยไม่ต้องนำเข้าไฟล์</p>
      </section>

      <div className={styles.toolbar}>
        <div className={styles.counter}><span className={styles.counterIcon}><UserRound size={22} /></span>
          <div><strong>{status === "ready" ? records.length.toLocaleString("th-TH") : "…"} <small>คน</small></strong>
            <span>{status === "ready" ? "บุคลากรพร้อมค้นหา" : "กำลังตรวจสอบข้อมูลบุคลากร"}</span></div>
        </div>
      </div>

      <section className={styles.results} aria-label="ผลการค้นหาบุคลากร">
        <div className={styles.tableTitle}><h2>รายชื่อบุคลากร</h2>
          <span>{query.trim() ? "พบ " + matches.length.toLocaleString("th-TH") + " รายการ" : "ค้นหาเพื่อแสดงผล"}</span>
        </div>
        {status === "loading" ? <div className={styles.empty}><UsersRound size={40} /><h3>กำลังโหลดรายชื่อบุคลากร…</h3></div>
        : status === "error" ? <div className={styles.empty}><UsersRound size={40} /><h3>ไม่สามารถโหลดรายชื่อได้</h3><p>กรุณาลองรีเฟรชหน้าเว็บอีกครั้ง</p></div>
        : !query.trim() ? <div className={styles.empty}><Search size={41} /><h3>พิมพ์ชื่อเพื่อเริ่มค้นหา</h3><p>ระบบจะแสดงเฉพาะชื่อ–นามสกุล ตำแหน่ง และหน่วยงาน</p></div>
        : !matches.length ? <div className={styles.empty}><Search size={39} /><h3>ไม่พบรายชื่อที่ค้นหา</h3><p>ลองค้นหาชื่อ นามสกุลบางส่วน หรือตำแหน่งงาน</p></div>
        : <div className={styles.tableScroll}><table>
            <thead><tr><th>ชื่อ–นามสกุล</th><th>ตำแหน่ง</th><th>หน่วยงานที่ปฏิบัติงาน</th></tr></thead>
            <tbody>{shown.map((item, i) => <tr key={item.name + "|" + item.position + "|" + i}>
              <td className={styles.name}><UserRound size={16} />{item.name}</td>
              <td>{item.position}</td>
              <td className={styles.workplace}><Building2 size={15} />{item.workplace}</td>
            </tr>)}</tbody>
          </table>{matches.length > shown.length && <p className={styles.limit}>แสดง 150 รายการแรก กรุณาระบุคำค้นหาให้ละเอียดขึ้น</p>}</div>}
      </section>
      <footer>กลุ่มงานพัสดุ โรงพยาบาลอุตรดิตถ์ · ทะเบียนบุคลากร ปี 2570</footer>
    </div>
  </main>;
}