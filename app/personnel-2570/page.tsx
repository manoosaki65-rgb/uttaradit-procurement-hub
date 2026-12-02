"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Building2, Search, ShieldCheck, UserRound, UsersRound, X } from "lucide-react";
import styles from "./personnel.module.css";

type Staff = { name: string; position: string; workplace: string };
const DIRECTORY = "/personnel-2570-directory.json";

type CommitteeSet = { id: string; title: string; heading: string; members: Staff[] };
const COMMITTEE_STORAGE = "personnel-2570-committee-sets-v1";
const roles = ["ประธานกรรมการ", "กรรมการ คนที่ 1", "กรรมการ คนที่ 2"];
const committeeHeadings = ["คณะกรรมการตรวจรับพัสดุ", "คณะกรรมการกำหนด Spec."];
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

  const [committeeMode,setCommitteeMode] = useState<"create"|"register"|"print"|null>(null);
  const [committeeSets,setCommitteeSets] = useState<CommitteeSet[]>([]);
  const [selected,setSelected] = useState<string[]>([]);
  const [job,setJob] = useState("");
  const [heading,setHeading] = useState("คณะกรรมการตรวจรับพัสดุ");
  const [members,setMembers] = useState<(Staff|null)[]>([null,null,null]);
  const [memberQueries,setMemberQueries] = useState(["","",""]);
  const [editing,setEditing] = useState<string|null>(null);
  const [committeeMessage,setCommitteeMessage] = useState("");
  useEffect(()=>{
    try {
      const raw = localStorage.getItem(COMMITTEE_STORAGE);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) setCommitteeSets(list.filter((x: CommitteeSet)=>x && typeof x.id==="string" && typeof x.title==="string" && typeof x.heading==="string" && Array.isArray(x.members) && x.members.length===3 && x.members.every(p=>p && typeof p.name==="string" && typeof p.position==="string" && typeof p.workplace==="string")));
      }
    } catch { setCommitteeMessage("ไม่สามารถอ่านทะเบียนในเครื่องนี้ได้"); }
  },[]);
  function persistCommittee(next: CommitteeSet[]) {
    try { localStorage.setItem(COMMITTEE_STORAGE,JSON.stringify(next)); setCommitteeSets(next); return true; }
    catch { setCommitteeMessage("บันทึกไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บของเบราว์เซอร์"); return false; }
  }
  function newCommittee() { setJob("");setHeading("คณะกรรมการตรวจรับพัสดุ");setMembers([null,null,null]);setMemberQueries(["","",""]);setEditing(null);setCommitteeMessage("");setCommitteeMode("create"); }
  function editCommittee(item: CommitteeSet) {setJob(item.title);setHeading(item.heading);setMembers(item.members);setMemberQueries(item.members.map(p=>p.name));setEditing(item.id);setCommitteeMessage("");setCommitteeMode("create");}
  function saveCommittee() {
    if (!job.trim()) {setCommitteeMessage("ยังไม่ได้กรอกชื่องาน / รายการ");document.getElementById("committee-job")?.focus();return;}
    if (!heading.trim()) {setCommitteeMessage("ยังไม่ได้กรอกหัวข้อที่พิมพ์ติดหน้าแฟ้ม");document.getElementById("committee-heading")?.focus();return;}
    const missing = members.findIndex(p=>!p);
    if (missing!==-1) {setCommitteeMessage("ยังไม่ได้เลือกรายชื่อ: "+roles[missing]);document.getElementById("committee-member-"+missing)?.focus();return;}
    const chosen = members.filter((p):p is Staff=>p!==null);
    if (new Set(chosen.map(staffKey)).size!==3) {setCommitteeMessage("รายชื่อกรรมการต้องไม่ซ้ำกัน");return;}
    const item: CommitteeSet = {id:editing || (typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),title:job.trim(),heading:heading.trim(),members:chosen};
    const next = editing ? committeeSets.map(p=>p.id===editing?item:p) : [...committeeSets,item];
    if (persistCommittee(next)) {setSelected(old=>Array.from(new Set([...old,item.id])));setCommitteeMessage("บันทึกชุดเรียบร้อย");setCommitteeMode("register");requestAnimationFrame(()=>document.getElementById("committee-panel")?.scrollIntoView({block:"start",behavior:"smooth"}));}
  }
  const chosenSets = committeeSets.filter(p=>selected.includes(p.id));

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
            <button type="button" className={styles.secondary} onClick={()=>{setCommitteeMessage("");setCommitteeMode("register");}}>ทะเบียนชุด คกก.</button>
            <button type="button" className={styles.secondary} onClick={()=>{setCommitteeMessage("");setCommitteeMode("print");}}>พิมพ์รายชื่อ</button>
          </div>
        </div>
        <div className={styles.heroIcon}><UsersRound size={86} strokeWidth={1.3} /></div>
      </header>


      {committeeMode && <section id="committee-panel" className={styles.searchBox} style={{margin:"20px 0"}}>
        <div className={styles.actions} style={{justifyContent:"space-between",marginBottom:15}}>
          <h2 style={{fontSize:18,color:"#194f78",fontWeight:800}}>{committeeMode==="create"?"สร้างชุด คกก.":committeeMode==="print"?"เลือกชุดสำหรับพิมพ์":"ทะเบียนชุด คกก."}</h2>
          <button type="button" className={styles.secondary} onClick={()=>setCommitteeMode(null)}>ปิด</button>
        </div>
        <p className={styles.hint}>ทะเบียนเก็บเฉพาะในเบราว์เซอร์เครื่องนี้ ไม่ใช่ทะเบียนกลาง และไม่เผยแพร่ข้อมูลชุดกรรมการขึ้นเซิร์ฟเวอร์</p>
        {committeeMessage && <p role="status" className={styles.notice}>{committeeMessage}</p>}
        {committeeMode==="create" ? <>
          <label htmlFor="committee-job" style={{marginTop:15}}>ชื่องาน / รายการ</label>
          <div className={styles.searchInput}><input id="committee-job" value={job} onChange={e=>setJob(e.target.value)} placeholder="ระบุชื่องานจัดซื้อจัดจ้าง"/></div>
          <label style={{marginTop:15}}>ประเภทชุด คกก.</label>
          <div className={styles.actions} role="group" aria-label="ประเภทชุด คกก.">
            {committeeHeadings.map(value=><button key={value} type="button" aria-pressed={heading===value} className={heading===value?styles.primary:styles.secondary} onClick={()=>setHeading(value)}>{value}</button>)}
          </div>
          <label htmlFor="committee-heading" style={{marginTop:15}}>หัวข้อที่พิมพ์ติดหน้าแฟ้ม</label>
          <div className={styles.searchInput}><input id="committee-heading" list="committee-headings" value={heading} onChange={e=>setHeading(e.target.value)}/></div>
          <datalist id="committee-headings"><option value="คณะกรรมการตรวจรับพัสดุ"/><option value="คณะกรรมการกำหนด Spec."/><option value="รายงานผลกำหนด SPEC."/><option value="เสนอ..."/></datalist>
          {roles.map((role,i)=>{
            const q=key(memberQueries[i]);
            const options=q&&!members[i]?records.filter(p=>key(p.name+" "+p.position+" "+p.workplace).includes(q)&&!members.some(m=>m&&staffKey(m)===staffKey(p))).slice(0,12):[];
            return <div key={role} style={{marginTop:18}}>
              <label htmlFor={"committee-member-"+i}>{i+1}. {role}</label>
              <div className={styles.searchInput}><Search size={18}/><input id={"committee-member-"+i} autoComplete="off" disabled={status!=="ready"} value={memberQueries[i]} onChange={e=>{setMemberQueries(old=>old.map((v,j)=>j===i?e.target.value:v));setMembers(old=>old.map((v,j)=>j===i?null:v));}} placeholder="ค้นหาชื่อ–นามสกุล"/></div>
              {members[i] && <p style={{color:"#277a58",fontSize:13,margin:"5px 0"}}>{members[i]?.position} · {members[i]?.workplace}</p>}
              {options.map((p,j)=><button type="button" key={staffKey(p)+j} style={{display:"block",width:"100%",textAlign:"left",borderBottom:"1px solid #dce8ef",padding:9,background:"white",cursor:"pointer"}} onClick={()=>{setMembers(old=>old.map((v,k)=>k===i?p:v));setMemberQueries(old=>old.map((v,k)=>k===i?p.name:v));}}><strong>{p.name}</strong><span style={{display:"block",fontSize:12,color:"#657e92"}}>{p.position} · {p.workplace}</span></button>)}
              {q&&!members[i]&&!options.length&&status==="ready"&&<p className={styles.hint}>ไม่พบรายชื่อที่ยังไม่ได้เลือก</p>}
            </div>;
          })}
          {committeeMessage && <p role="alert" className={styles.error} style={{marginTop:14}}>{committeeMessage}</p>}
          <p className={styles.hint}>เลือกแล้ว {members.filter(Boolean).length}/3 คน · {job.trim()?"ระบุชื่องานแล้ว":"ยังไม่ได้ระบุชื่องาน"}</p>
          <div className={styles.actions} style={{marginTop:18}}><button className={styles.primary} type="button" onClick={saveCommittee}>บันทึกชุด คกก.</button><button type="button" className={styles.secondary} onClick={()=>setCommitteeMode("register")}>ยกเลิก</button></div>
        </> : <>
          <div className={styles.actions} style={{margin:"15px 0"}}>
            <button type="button" className={styles.secondary} onClick={newCommittee}>+ สร้างชุด</button>
            <button type="button" className={styles.secondary} onClick={()=>setSelected(committeeSets.map(p=>p.id))}>เลือกทั้งหมด</button>
            <button type="button" className={styles.secondary} onClick={()=>setSelected([])}>ล้างการเลือก</button>
            <button type="button" className={styles.primary} disabled={!chosenSets.length} onClick={()=>printCommittees(chosenSets,true)}>พิมพ์แบบย่อ A4 (12 ชุด/หน้า)</button>
            <button type="button" className={styles.secondary} disabled={!chosenSets.length} onClick={()=>printCommittees(chosenSets,false)}>พิมพ์ A4 แบบเต็ม (ร่าง)</button>
          </div>
          <p className={styles.hint}>เลือก {chosenSets.length} ชุด · แบบย่อ {Math.ceil(chosenSets.length/12)} หน้า A4 · 2 คอลัมน์ × 6 แถว · ป้าย 95 × 45 มม. · พิมพ์ขนาดจริง 100% ปิดหัวและท้ายกระดาษ</p>
          {!committeeSets.length?<p className={styles.hint}>ยังไม่มีชุดกรรมการ กรุณาสร้างชุดก่อน</p>:<div className={styles.tableScroll}><table><thead><tr><th>เลือก</th><th>ชื่องาน / หัวข้อ</th><th>รายชื่อกรรมการ</th><th>จัดการ</th></tr></thead><tbody>{committeeSets.map(item=><tr key={item.id}><td><input type="checkbox" aria-label={"เลือก "+item.title} checked={selected.includes(item.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/></td><td><strong>{item.title}</strong><div>{item.heading}</div></td><td>{item.members.map((p,i)=><div key={i}>{i+1}. {p.name}</div>)}</td><td><button type="button" className={styles.secondary} onClick={()=>editCommittee(item)}>แก้ไข</button> <button type="button" className={styles.secondary} onClick={()=>{if(window.confirm("ลบชุดนี้จากเครื่องนี้หรือไม่?")&&persistCommittee(committeeSets.filter(p=>p.id!==item.id)))setSelected(old=>old.filter(id=>id!==item.id));}}>ลบ</button></td></tr>)}</tbody></table></div>}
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