import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';

const darkT = { pageBg:'#070d1a', headerBg:'#0a1020', sidebarBg:'#0a1020', cardBg:'#0e1628', inputBg:'#141f35', text:'#e4ecf7', muted:'#6b82a8', border:'rgba(255,255,255,0.07)', accent:'#c9a84c', green:'#22c55e', red:'#e05252' };
const lightT = { pageBg:'#f0f4fb', headerBg:'#0e1e36', sidebarBg:'#0e1e36', cardBg:'#ffffff', inputBg:'#eef2f8', text:'#0d1b2e', muted:'#5a7090', border:'rgba(0,0,0,0.09)', accent:'#b8922e', green:'#16a34a', red:'#dc2626' };
const TCtx = createContext({ theme: darkT, isDark: true, toggle: () => {} });
const useT = () => useContext(TCtx);
const F = "'Plus Jakarta Sans', sans-serif";
const M = "'JetBrains Mono', monospace";

const DEFAULT_BOOKS = [
  { id:1, nama:'Kunci Kontrak 2024 A', rak:'RAK-A1', nfcKey:'04A2B3C1', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:2, nama:'Kunci Kontrak 2024 B', rak:'RAK-A2', nfcKey:'04A2B3C2', status:'diambil', pengambil:'RAF', tarikhAmbil:'2026-07-10T09:15:00' },
  { id:3, nama:'Kunci Laporan Kewangan Q1', rak:'RAK-A3', nfcKey:'04A2B3C3', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:4, nama:'Kunci Laporan Kewangan Q2', rak:'RAK-B1', nfcKey:'04A2B3C4', status:'diambil', pengambil:'Ahmad', tarikhAmbil:'2026-07-11T14:30:00' },
  { id:5, nama:'Kunci Sumber Manusia', rak:'RAK-B2', nfcKey:'04A2B3C5', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:6, nama:'Kunci Pentadbiran Am', rak:'RAK-B3', nfcKey:'04A2B3C6', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:7, nama:'Kunci Perolehan 2024', rak:'RAK-C1', nfcKey:'04A2B3C7', status:'diambil', pengambil:'Siti', tarikhAmbil:'2026-07-12T10:45:00' },
  { id:8, nama:'Kunci Aset Tetap', rak:'RAK-C2', nfcKey:'04A2B3C8', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:9, nama:'Kunci Penyelenggaraan', rak:'RAK-C3', nfcKey:'04A2B3C9', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:10, nama:'Kunci Latihan Staf', rak:'RAK-D1', nfcKey:'04A2B3CA', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:11, nama:'Kunci Keselamatan', rak:'RAK-D2', nfcKey:'04A2B3CB', status:'diambil', pengambil:'RAF', tarikhAmbil:'2026-07-09T11:20:00' },
  { id:12, nama:'Kunci IT & Rangkaian', rak:'RAK-D3', nfcKey:'04A2B3CC', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:13, nama:'Kunci Undang-undang', rak:'RAK-E1', nfcKey:'04A2B3CD', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:14, nama:'Kunci Audit 2023', rak:'RAK-E2', nfcKey:'04A2B3CE', status:'ada', pengambil:null, tarikhAmbil:null },
  { id:15, nama:'Kunci Audit 2024', rak:'RAK-E3', nfcKey:'04A2B3CF', status:'diambil', pengambil:'Ahmad', tarikhAmbil:'2026-07-13T08:00:00' },
];
const BUILTIN_V = { id:0, nama:'RAF', username:'RAF', password:'RAF', nfcKey:'04A0B0RA', tarikhDaftar:'2026-01-01T00:00:00' };
const DEFAULT_HISTORY = [
  { id:1, tarikh:'2026-07-09T11:20:00', visitor:'RAF', kunci:'Kunci Keselamatan', rak:'RAK-D2', tindakan:'Pengambilan' },
  { id:2, tarikh:'2026-07-10T09:15:00', visitor:'RAF', kunci:'Kunci Kontrak 2024 B', rak:'RAK-A2', tindakan:'Pengambilan' },
  { id:3, tarikh:'2026-07-11T14:30:00', visitor:'Ahmad', kunci:'Kunci Laporan Kewangan Q2', rak:'RAK-B1', tindakan:'Pengambilan' },
  { id:4, tarikh:'2026-07-12T10:45:00', visitor:'Siti', kunci:'Kunci Perolehan 2024', rak:'RAK-C1', tindakan:'Pengambilan' },
  { id:5, tarikh:'2026-07-13T08:00:00', visitor:'Ahmad', kunci:'Kunci Audit 2024', rak:'RAK-E3', tindakan:'Pengambilan' },
];

const _mc = { visitors: null, books: null, history: null };
function load4(key, def) { if (_mc[key]) return _mc[key]; try { const v = localStorage.getItem('arkib_'+key); if (v) { _mc[key]=JSON.parse(v); return _mc[key]; } } catch(e){} try { const v = sessionStorage.getItem('arkib_'+key); if (v) { _mc[key]=JSON.parse(v); return _mc[key]; } } catch(e){} return def; }
function save4(key, data) { _mc[key]=data; const s=JSON.stringify(data); try{localStorage.setItem('arkib_'+key,s);}catch(e){} try{sessionStorage.setItem('arkib_'+key,s);}catch(e){} }
const loadV = () => load4('visitors', [BUILTIN_V]);
const saveV = (v) => save4('visitors', v);
const loadB = () => load4('books', DEFAULT_BOOKS);
const saveB = (b) => save4('books', b);
const loadH = () => load4('history', DEFAULT_HISTORY);
const saveH = (h) => save4('history', h);
function loadSess() { try { const s=localStorage.getItem('arkib_sess'); if(s) return JSON.parse(s); } catch(e){} return null; }
function saveSess(u) { try{localStorage.setItem('arkib_sess',JSON.stringify(u));}catch(e){} }
function clearSess() { try{localStorage.removeItem('arkib_sess');}catch(e){} }

function useESP32() { const [c,setC]=useState(false); useEffect(()=>{const t=setTimeout(()=>setC(true),2000);const i=setInterval(()=>setC(p=>(Math.random()<0.15?!p:p)),5000);return()=>{clearTimeout(t);clearInterval(i);};},[]); return c; }

function exportHistoryExcel(history) {
  const now=new Date(); const oneMonthAgo=new Date(now.getFullYear(),now.getMonth()-1,now.getDate());
  const filtered=history.filter(h=>new Date(h.tarikh)>=oneMonthAgo);
  const headers=['Bil','Tarikh & Masa','Visitor','Kunci','Rak','Tindakan'];
  const rows=filtered.map((h,i)=>[i+1,new Date(h.tarikh).toLocaleString('ms-MY',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),h.visitor,h.kunci,h.rak,h.tindakan]);
  const csv=[headers,...rows].map(r=>r.map(c=>'"'+c+'"').join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a');
  a.href=url; a.download='ARKIBSYS_History_'+now.toISOString().slice(0,10)+'.csv'; a.click(); URL.revokeObjectURL(url);
}

const I = ({ n, s=20, c='' }) => {
  const p = {
    archive:'M3 6h18v4H3V6zm0 6h18v8H3v-8zm6 4h6', menu:'M3 6h18M3 12h18M3 18h18',
    sun:'M12 3v2m0 14v2M5.6 5.6l1.4 1.4m10 10l1.4 1.4M3 12h2m14 0h2M5.6 18.4l1.4-1.4m10-10l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z',
    moon:'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z', dashboard:'M4 4h7v7H4V4zm9 0h7v4h-7V4zM4 13h7v7H4v-7zm9 3h7v4h-7v-4z',
    about:'M12 11v6m0-10h.01M12 22a10 10 0 100-20 10 10 0 000 20z', admin:'M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4z',
    help:'M12 22a10 10 0 100-20 10 10 0 000 20zM9.1 9a3 3 0 015.8 1c0 2-3 3-3 3m0 3h.01', logout:'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4m7 14l5-5-5-5m5 5H9',
    edit:'M11 4H4v16h16v-7m-2.5-9.5a2.1 2.1 0 013 3L12 15l-4 1 1-4 8.5-8.5z', trash:'M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z',
    plus:'M12 5v14M5 12h14', eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 9a3 3 0 100 6 3 3 0 000-6z',
    eyeOff:'M17.9 17.9A10.4 10.4 0 0112 19c-6.5 0-10-7-10-7a18.4 18.4 0 014.1-5.1m3.3-2A10.4 10.4 0 0112 5c6.5 0 10 7 10 7a18.4 18.4 0 01-2.2 3.2M1 1l22 22M9.9 9.9a3 3 0 004.2 4.2',
    close:'M6 6l12 12M18 6L6 18', search:'M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z', user:'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
    nfc:'M6 8.5A7 7 0 016 15.5M9 6a11 11 0 010 12M12 3.5a15 15 0 010 17M15 6a11 11 0 010 12M18 8.5a7 7 0 010 7',
    wifi:'M5 12.5a10 10 0 0114 0M8 15.5a6 6 0 018 0M11 18.5a2 2 0 012 0', check:'M5 13l4 4L19 7',
    download:'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2', clock:'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
    arrowDown:'M12 5v14M5 12l7 7 7-7', arrowUp:'M12 19V5M5 12l7-7 7 7',
  };
  return <svg width={s} height={s} viewBox="0 0 24 24" className={c} style={{display:'inline-block',verticalAlign:'middle'}}><path d={p[n]} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};

function LoginPage({ onLogin }) {
  const [u,setU]=useState(''), [p,setP]=useState(''), [sp,setSp]=useState(false), [err,setErr]=useState('');
  const [vs,setVs]=useState([]);
  useEffect(()=>{setVs(loadV());},[]);
  const submit=(e)=>{e.preventDefault();setErr('');const un=u.trim().toUpperCase(),pw=p.trim();if(un==='ADMIN'&&pw==='ADMIN'){onLogin({username:'ADMIN',nama:'ADMIN',role:'admin'});return;}const v=vs.find(x=>x.username.toUpperCase()===un&&x.password===pw);if(v)onLogin({username:v.username,nama:v.nama,role:'visitor',id:v.id});else setErr('Nama pengguna atau kata laluan tidak sah.');};
  const inp={width:'100%',padding:'14px 16px',background:darkT.inputBg,border:'1px solid '+darkT.border,borderRadius:'8px',color:darkT.text,fontSize:'15px',outline:'none',fontFamily:F};
  const lbl={display:'block',fontFamily:M,fontSize:'11px',color:'#6b82a8',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'8px'};
  return (
    <div style={{minHeight:'100dvh',display:'flex',background:darkT.pageBg,fontFamily:F}}>
      <div className="hidden lg:flex" style={{flex:1,position:'relative',overflow:'hidden',background:'linear-gradient(135deg,#070d1a 0%,#0e1628 50%,#0a1020 100%)'}}>
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(201,168,76,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,0.04) 1px,transparent 1px)',backgroundSize:'40px 40px'}} />
        <div style={{position:'absolute',top:'20%',left:'30%',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle,rgba(201,168,76,0.08) 0%,transparent 70%)'}} />
        <div style={{position:'relative',zIndex:1,display:'flex',flexDirection:'column',justifyContent:'center',padding:'64px',maxWidth:'600px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'32px'}}>
            <div style={{width:'48px',height:'48px',borderRadius:'10px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',display:'flex',alignItems:'center',justifyContent:'center'}}><I n="archive" s={26} c="text-[#070d1a]" /></div>
            <span style={{fontSize:'28px',fontWeight:800,color:'#e4ecf7',letterSpacing:'-0.02em'}}>ARKIB<span style={{color:'#c9a84c'}}>SYS</span></span>
          </div>
          <h1 style={{fontSize:'42px',fontWeight:800,color:'#e4ecf7',lineHeight:1.15,marginBottom:'16px',letterSpacing:'-0.03em'}}>Sistem Pengurusan<br /><span style={{color:'#c9a84c'}}>Rak Simpanan</span> Digital</h1>
          <p style={{fontSize:'16px',color:'#6b82a8',lineHeight:1.7,marginBottom:'40px',maxWidth:'440px'}}>Platform arkib enterprise untuk pengurusan rekod, pengesanan kunci, dan kawalan akses pelawat dengan teknologi NFC.</p>
          <div style={{display:'flex',gap:'32px'}}>
            {[['Rekod','15+'],['Rak','5'],['Keselamatan','NFC']].map(([k,v])=>(<div key={k}><div style={{fontFamily:M,fontSize:'11px',color:'#6b82a8',textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:'6px'}}>{k}</div><div style={{fontSize:'32px',fontWeight:800,color:v==='NFC'?'#c9a84c':'#e4ecf7'}}>{v}</div></div>))}
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center" style={{padding:'32px',background:darkT.pageBg}}>
        <div style={{width:'100%',maxWidth:'400px'}}>
          <div className="lg:hidden" style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'40px',justifyContent:'center'}}>
            <div style={{width:'44px',height:'44px',borderRadius:'10px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',display:'flex',alignItems:'center',justifyContent:'center'}}><I n="archive" s={24} c="text-[#070d1a]" /></div>
            <span style={{fontSize:'24px',fontWeight:800,color:'#e4ecf7'}}>ARKIB<span style={{color:'#c9a84c'}}>SYS</span></span>
          </div>
          <div style={{fontFamily:M,fontSize:'11px',color:'#6b82a8',textTransform:'uppercase',letterSpacing:'0.14em',marginBottom:'8px'}}>Selamat Datang</div>
          <h2 style={{fontSize:'28px',fontWeight:800,color:'#e4ecf7',marginBottom:'32px',letterSpacing:'-0.02em'}}>Log Masuk Sistem</h2>
          <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:'20px'}}>
            <div><label style={lbl}>Nama Pengguna</label><input type="text" value={u} onChange={e=>setU(e.target.value)} placeholder="Masukkan nama pengguna" style={inp} onFocus={e=>e.target.style.borderColor=darkT.accent} onBlur={e=>e.target.style.borderColor=darkT.border} required /></div>
            <div><label style={lbl}>Kata Laluan</label><div style={{position:'relative'}}>
              <input type={sp?'text':'password'} value={p} onChange={e=>setP(e.target.value)} placeholder="Masukkan kata laluan" style={{...inp,paddingRight:'48px'}} onFocus={e=>e.target.style.borderColor=darkT.accent} onBlur={e=>e.target.style.borderColor=darkT.border} required />
              <button type="button" onClick={()=>setSp(!sp)} style={{position:'absolute',right:'12px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#6b82a8',padding:'4px'}}><I n={sp?'eyeOff':'eye'} s={18} /></button>
            </div></div>
            {err && <div style={{padding:'12px 16px',background:'rgba(224,82,82,0.1)',border:'1px solid rgba(224,82,82,0.3)',borderRadius:'8px',color:'#e05252',fontSize:'13px'}}>{err}</div>}
            <button type="submit" style={{width:'100%',padding:'14px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',border:'none',borderRadius:'8px',color:'#070d1a',fontSize:'15px',fontWeight:700,cursor:'pointer',fontFamily:F}}>Log Masuk</button>
          </form>
          <div style={{marginTop:'24px',padding:'14px 16px',background:'rgba(201,168,76,0.06)',border:'1px solid rgba(201,168,76,0.15)',borderRadius:'8px'}}>
            <div style={{fontFamily:M,fontSize:'10px',color:'#6b82a8',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'4px'}}>Akses Pentadbir</div>
            <div style={{fontSize:'13px',color:'#e4ecf7'}}>ADMIN / ADMIN</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThemeProv({ children }) {
  const [isDark,setIsDark]=useState(()=>{try{return localStorage.getItem('arkib_theme')!=='light';}catch(e){return true;}});
  const theme=isDark?darkT:lightT;
  const toggle=useCallback(()=>setIsDark(p=>{const n=!p;try{localStorage.setItem('arkib_theme',n?'dark':'light');}catch(e){}return n;}),[]);
  return <TCtx.Provider value={{theme,isDark,toggle}}>{children}</TCtx.Provider>;
}

function Header({ user, onToggle }) {
  const { isDark, toggle } = useT();
  return (
    <header style={{position:'sticky',top:0,zIndex:50,height:'60px',background:darkT.headerBg,borderBottom:'1px solid '+darkT.border,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 16px',flexShrink:0}}>
      <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
        <button onClick={onToggle} style={{background:'none',border:'none',cursor:'pointer',color:'#e4ecf7',padding:'6px',display:'flex'}}><I n="menu" s={22} /></button>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <div style={{width:'32px',height:'32px',borderRadius:'7px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',display:'flex',alignItems:'center',justifyContent:'center'}}><I n="archive" s={18} c="text-[#070d1a]" /></div>
          <span style={{fontSize:'18px',fontWeight:800,color:'#e4ecf7',letterSpacing:'-0.02em'}}>ARKIB<span style={{color:'#c9a84c'}}>SYS</span></span>
        </div>
      </div>
      <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
        <span style={{fontSize:'14px',color:'#6b82a8'}}>Hi, <span style={{color:'#e4ecf7',fontWeight:600}}>{user.nama}</span></span>
        <button onClick={toggle} style={{background:'none',border:'1px solid '+darkT.border,borderRadius:'8px',cursor:'pointer',color:'#e4ecf7',padding:'8px',display:'flex',alignItems:'center',justifyContent:'center',width:'38px',height:'38px'}}><I n={isDark?'sun':'moon'} s={18} /></button>
      </div>
    </header>
  );
}

function Sidebar({ user, cur, onNav, open, onClose, onLogout }) {
  const isAdmin = user.role === 'admin';
  const items = [{k:'dashboard',l:'Dashboard',i:'dashboard'},{k:'about',l:'About',i:'about'},...(isAdmin?[{k:'admin',l:'Admin',i:'admin'}]:[]),{k:'help',l:'Help',i:'help'}];
  return (
    <>
      {open && <div onClick={onClose} className="md:hidden" style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:40}} />}
      <aside style={{position:'fixed',top:0,left:0,bottom:0,width:'260px',background:darkT.sidebarBg,borderRight:'1px solid '+darkT.border,transform:open?'translateX(0)':'translateX(-100%)',transition:'transform 0.3s ease',zIndex:45,display:'flex',flexDirection:'column'}} className="md:translate-x-0 md:static md:z-auto">
        <div style={{height:'60px',display:'flex',alignItems:'center',gap:'10px',padding:'0 20px',borderBottom:'1px solid '+darkT.border,flexShrink:0}}>
          <div style={{width:'32px',height:'32px',borderRadius:'7px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',display:'flex',alignItems:'center',justifyContent:'center'}}><I n="archive" s={18} c="text-[#070d1a]" /></div>
          <span style={{fontSize:'18px',fontWeight:800,color:'#e4ecf7'}}>ARKIB<span style={{color:'#c9a84c'}}>SYS</span></span>
        </div>
        <nav style={{flex:1,padding:'16px 12px',display:'flex',flexDirection:'column',gap:'4px',overflowY:'auto'}}>
          {items.map(it=><button key={it.k} onClick={()=>{onNav(it.k);onClose();}} style={{display:'flex',alignItems:'center',gap:'12px',padding:'12px 16px',background:cur===it.k?'rgba(201,168,76,0.1)':'transparent',border:'none',borderRadius:'8px',cursor:'pointer',color:cur===it.k?'#c9a84c':'#6b82a8',fontSize:'14px',fontWeight:cur===it.k?600:500,fontFamily:F,textAlign:'left'}}><I n={it.i} s={20} /> {it.l}</button>)}
        </nav>
        <div style={{padding:'16px',borderTop:'1px solid '+darkT.border,flexShrink:0}}>
          <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'12px'}}>
            <div style={{width:'40px',height:'40px',borderRadius:'50%',background:'rgba(201,168,76,0.15)',display:'flex',alignItems:'center',justifyContent:'center',color:'#c9a84c'}}><I n="user" s={20} /></div>
            <div><div style={{fontSize:'14px',fontWeight:600,color:'#e4ecf7'}}>{user.nama}</div><div style={{fontFamily:M,fontSize:'10px',color:'#6b82a8',textTransform:'uppercase',letterSpacing:'0.1em'}}>{isAdmin?'Pentadbir':'Pelawat'}</div></div>
          </div>
          <button onClick={onLogout} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',padding:'10px',background:'rgba(224,82,82,0.1)',border:'1px solid rgba(224,82,82,0.2)',borderRadius:'8px',color:'#e05252',fontSize:'13px',fontWeight:600,cursor:'pointer',fontFamily:F}}><I n="logout" s={16} /> Log Keluar</button>
        </div>
      </aside>
    </>
  );
}

function BottomNav({ cur, onNav, isAdmin }) {
  const items = [{k:'dashboard',l:'Dashboard',i:'dashboard'},{k:'about',l:'About',i:'about'},...(isAdmin?[{k:'admin',l:'Admin',i:'admin'}]:[]),{k:'help',l:'Help',i:'help'}];
  return (
    <nav className="md:hidden" style={{position:'fixed',bottom:0,left:0,right:0,height:'64px',background:darkT.headerBg,borderTop:'1px solid '+darkT.border,display:'flex',zIndex:40}}>
      {items.map(it=><button key={it.k} onClick={()=>onNav(it.k)} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'2px',background:'none',border:'none',cursor:'pointer',color:cur===it.k?'#c9a84c':'#6b82a8',fontFamily:F}}><I n={it.i} s={20} /><span style={{fontSize:'10px',fontWeight:500}}>{it.l}</span></button>)}
    </nav>
  );
}

function DashboardPage({ user, books, setBooks, history, setHistory }) {
  const { theme: t } = useT();
  const isAdmin = user.role === 'admin';
  const [search,setSearch]=useState(''), [modal,setModal]=useState(null), [edit,setEdit]=useState(null);
  const esp32 = useESP32();
  const filtered = books.filter(b=>b.nama.toLowerCase().includes(search.toLowerCase())||b.rak.toLowerCase().includes(search.toLowerCase()));
  const ada = books.filter(b=>b.status==='ada').length, ambil = books.filter(b=>b.status==='diambil').length;
  const toggle=(b)=>{const now=new Date().toISOString();const newStatus=b.status==='ada'?'diambil':'ada';const newEntry={id:Date.now(),tarikh:now,visitor:user.nama,kunci:b.nama,rak:b.rak,tindakan:newStatus==='diambil'?'Pengambilan':'Pemulangan'};setBooks(books.map(x=>x.id===b.id?(newStatus==='diambil'?{...x,status:'diambil',pengambil:user.nama,tarikhAmbil:now}:{...x,status:'ada',pengambil:null,tarikhAmbil:null}):x));setHistory([newEntry,...history]);setEdit(null);};
  const fmtD=(iso)=>{if(!iso)return'-';return new Date(iso).toLocaleString('ms-MY',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});};
  return (
    <div style={{padding:'24px',maxWidth:'1200px',margin:'0 auto',paddingBottom:'88px'}} className="md:pb-6">
      <div style={{marginBottom:'24px'}}>
        <div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:'6px'}}>Papan Pemuka</div>
        <h1 style={{fontSize:'28px',fontWeight:800,color:t.text,letterSpacing:'-0.02em'}}>Selamat datang, {user.nama}</h1>
      </div>
      {isAdmin && (
        <div style={{marginBottom:'20px',padding:'16px 20px',background:esp32?'rgba(34,197,94,0.08)':'rgba(224,82,82,0.08)',border:'1px solid '+(esp32?'rgba(34,197,94,0.2)':'rgba(224,82,82,0.2)'),borderRadius:'10px',display:'flex',alignItems:'center',gap:'12px'}}>
          <div style={{position:'relative',width:'12px',height:'12px'}}>
            <div style={{width:'12px',height:'12px',borderRadius:'50%',background:esp32?t.green:t.red}} />
            {esp32 && <div style={{position:'absolute',inset:0,borderRadius:'50%',background:t.green,animation:'pulse 2s infinite'}} />}
          </div>
          <div><div style={{fontSize:'14px',fontWeight:600,color:t.text}}>ESP32 NFC Gateway — {esp32?'ONLINE':'OFFLINE'}</div><div style={{fontFamily:M,fontSize:'11px',color:t.muted}}>Endpoint: http://192.168.1.100:8080/nfc · UID: 8-digit hex</div></div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" style={{marginBottom:'24px'}}>
        {[['Jumlah Rekod',books.length,t.text],['Tersedia',ada,t.green],['Diambil',ambil,t.red]].map(([l,v,c])=>(
          <div key={l} style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'20px'}}>
            <div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'8px'}}>{l}</div>
            <div style={{fontSize:'36px',fontWeight:800,color:c}}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{position:'relative',marginBottom:'16px'}}>
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Carian..." style={{width:'100%',padding:'12px 16px 12px 44px',background:t.inputBg,border:'1px solid '+t.border,borderRadius:'8px',color:t.text,fontSize:'14px',outline:'none',fontFamily:F}} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} />
        <div style={{position:'absolute',left:'14px',top:'50%',transform:'translateY(-50%)',color:t.muted}}><I n="search" s={18} /></div>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',overflow:'hidden'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid '+t.border,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <h2 style={{fontSize:'16px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>RAK SIMPANAN</h2>
          {isAdmin && <span style={{fontFamily:M,fontSize:'10px',color:'#c9a84c',background:'rgba(201,168,76,0.1)',padding:'4px 10px',borderRadius:'99px',border:'1px solid rgba(201,168,76,0.2)',textTransform:'uppercase',letterSpacing:'0.1em'}}>ADMIN</span>}
        </div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',minWidth:'480px',borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid '+t.border}}>{['#','Nama','Tempat Rak','Status'].map(h=><th key={h} style={{padding:'12px 16px',textAlign:'left',fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em'}}>{h}</th>)}{isAdmin && <th style={{padding:'12px 16px',textAlign:'center',fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em'}}>Tindakan</th>}</tr></thead>
            <tbody>
              {filtered.map((b,idx)=>(
                <tr key={b.id} style={{borderBottom:'1px solid '+t.border}}>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{idx+1}</td>
                  <td style={{padding:'12px 16px',fontSize:'14px',color:t.text,fontWeight:500}}>{b.nama}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{b.rak}</td>
                  <td style={{padding:'12px 16px'}}>
                    <button onClick={()=>b.status==='diambil'&&setModal(b)} style={{display:'flex',alignItems:'center',gap:'8px',background:'none',border:'none',cursor:b.status==='diambil'?'pointer':'default',fontFamily:F,fontSize:'13px',fontWeight:600,color:b.status==='ada'?t.green:t.red,padding:0}}>
                      <span style={{position:'relative',width:'10px',height:'10px',display:'inline-block'}}>
                        <span style={{position:'absolute',inset:0,borderRadius:'50%',background:b.status==='ada'?t.green:t.red}} />
                        <span style={{position:'absolute',inset:0,borderRadius:'50%',background:b.status==='ada'?t.green:t.red,animation:'pulse 2s infinite'}} />
                      </span>{b.status==='ada'?'ADA':'DIAMBIL'}
                    </button>
                  </td>
                  {isAdmin && <td style={{padding:'12px 16px',textAlign:'center'}}><button onClick={()=>setEdit(b)} style={{background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.2)',borderRadius:'6px',cursor:'pointer',color:'#c9a84c',padding:'6px',display:'inline-flex'}}><I n="edit" s={16} /></button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isAdmin && <div style={{padding:'12px 20px',borderTop:'1px solid '+t.border,fontFamily:M,fontSize:'11px',color:t.muted}}>Klik pada status DIAMBIL untuk mengetahui nama pengambil</div>}
      </div>
      {modal && (
        <div onClick={()=>setModal(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}>
          <div onClick={e=>e.stopPropagation()} style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'12px',padding:'28px',maxWidth:'420px',width:'100%'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'20px'}}>
              <h3 style={{fontSize:'18px',fontWeight:700,color:t.text}}>Maklumat Pengambil</h3>
              <button onClick={()=>setModal(null)} style={{background:'none',border:'none',cursor:'pointer',color:t.muted,padding:'4px'}}><I n="close" s={20} /></button>
            </div>
            {[['Nama Kunci',modal.nama],['Nama Pengambil',modal.pengambil||'-'],['Tarikh & Masa',fmtD(modal.tarikhAmbil)]].map(([l,v])=>(
              <div key={l} style={{marginBottom:'16px'}}><div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'4px'}}>{l}</div><div style={{fontSize:'15px',color:t.text,fontWeight:600}}>{v}</div></div>
            ))}
          </div>
        </div>
      )}
      {edit && (
        <div onClick={()=>setEdit(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}>
          <div onClick={e=>e.stopPropagation()} style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'12px',padding:'28px',maxWidth:'380px',width:'100%'}}>
            <h3 style={{fontSize:'18px',fontWeight:700,color:t.text,marginBottom:'8px'}}>Tukar Status</h3>
            <p style={{fontSize:'14px',color:t.muted,marginBottom:'8px'}}><span style={{color:t.text,fontWeight:600}}>{edit.nama}</span> — {edit.rak}</p>
            <p style={{fontSize:'13px',color:t.muted,marginBottom:'20px'}}>Status semasa: <span style={{fontWeight:600,color:edit.status==='ada'?t.green:t.red}}>{edit.status==='ada'?'ADA':'DIAMBIL'}</span><br />Tukar ke: <span style={{fontWeight:600,color:edit.status==='ada'?t.red:t.green}}>{edit.status==='ada'?'DIAMBIL':'ADA'}</span></p>
            <div style={{display:'flex',gap:'12px'}}>
              <button onClick={()=>toggle(edit)} style={{flex:1,padding:'12px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',border:'none',borderRadius:'8px',color:'#070d1a',fontSize:'14px',fontWeight:700,cursor:'pointer',fontFamily:F}}><I n="check" s={16} /> Sahkan</button>
              <button onClick={()=>setEdit(null)} style={{flex:1,padding:'12px',background:'transparent',border:'1px solid '+t.border,borderRadius:'8px',color:t.text,fontSize:'14px',fontWeight:600,cursor:'pointer',fontFamily:F}}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AboutPage({ user }) {
  const { theme: t } = useT();
  const isAdmin = user.role === 'admin';
  const feats = ['Pengurusan rekod rak simpanan berpusat','Pengesanan status kunci secara real-time','Sistem pengguna berbilang peringkat','Papan pemuka statistik dan carian pantas','Rekod tarikh dan masa pengambilan kunci'];
  const steps = [
    {n:'01',t:'Tap Kad NFC',d:'Pelawat menekan kad NFC peribadi pada pembaca ESP32 untuk pengenalan diri'},
    {n:'02',t:'Tap Kunci NFC',d:'Pelawat menekan kunci NFC pada pembaca untuk ambil atau pulangkan kunci'},
    {n:'03',t:'ESP32 + Arduino',d:'ESP32 menerima UID dari Arduino dan menghantar ke pelayan web ARKIBSYS'},
    {n:'04',t:'Kemas Kini',d:'Sistem mengemas kini status kunci, pengambil, dan merekod ke history'},
  ];
  return (
    <div style={{padding:'24px',maxWidth:'900px',margin:'0 auto',paddingBottom:'88px'}} className="md:pb-6">
      <div style={{marginBottom:'24px'}}>
        <div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:'6px'}}>Tentang Sistem</div>
        <h1 style={{fontSize:'28px',fontWeight:800,color:t.text,letterSpacing:'-0.02em'}}>ARKIBSYS</h1>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'24px',marginBottom:'20px'}}>
        <p style={{fontSize:'15px',color:t.text,lineHeight:1.7}}>ARKIBSYS (Sistem Rak Simpanan) ialah platform pengurusan arkib enterprise yang direka untuk mengurus dan mengesan rekod kunci simpanan dengan cekap. Sistem ini membolehkan pentadbir mengurus rekod, mendaftar pelawat, dan mengesan status setiap kunci yang disimpan di rak.</p>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'24px',marginBottom:'20px'}}>
        <h2 style={{fontSize:'16px',fontWeight:700,color:t.text,marginBottom:'16px',fontFamily:M,letterSpacing:'0.05em'}}>CIRI-CIRI SISTEM</h2>
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          {feats.map((f,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:'12px'}}><div style={{width:'24px',height:'24px',borderRadius:'6px',background:'rgba(201,168,76,0.1)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><I n="check" s={14} c="text-[#c9a84c]" /></div><span style={{fontSize:'14px',color:t.text}}>{f}</span></div>)}
        </div>
      </div>
      {isAdmin && (
        <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'24px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'16px'}}>
            <I n="nfc" s={20} c="text-[#c9a84c]" />
            <h2 style={{fontSize:'16px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>ALIRAN KERJA NFC (2-TAP)</h2>
            <span style={{fontFamily:M,fontSize:'10px',color:'#c9a84c',background:'rgba(201,168,76,0.1)',padding:'3px 8px',borderRadius:'99px',border:'1px solid rgba(201,168,76,0.2)',textTransform:'uppercase',letterSpacing:'0.1em'}}>ADMIN</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s,i)=><div key={i}><div style={{fontFamily:M,fontSize:'28px',fontWeight:800,color:'#c9a84c',marginBottom:'8px',opacity:0.5}}>{s.n}</div><div style={{fontSize:'15px',fontWeight:700,color:t.text,marginBottom:'4px'}}>{s.t}</div><div style={{fontSize:'13px',color:t.muted,lineHeight:1.5}}>{s.d}</div></div>)}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPage({ user, books, setBooks, visitors, setVisitors, history, setHistory }) {
  const { theme: t } = useT();
  const esp32 = useESP32();
  const [nb,setNb]=useState({nama:'',rak:'',nfcKey:''});
  const [nv,setNv]=useState({nama:'',username:'',password:'',nfcKey:''});
  const [svp,setSvp]=useState(false), [snk,setSnk]=useState(false), [svps,setSvps]=useState(false), [svnk,setSvnk]=useState(false);
  const addB=(e)=>{e.preventDefault();if(!nb.nama||!nb.rak||!nb.nfcKey)return;setBooks([...books,{id:Date.now(),nama:nb.nama,rak:nb.rak,nfcKey:nb.nfcKey,status:'ada',pengambil:null,tarikhAmbil:null}]);setNb({nama:'',rak:'',nfcKey:''});};
  const delB=(id)=>setBooks(books.filter(b=>b.id!==id));
  const addV=(e)=>{e.preventDefault();if(!nv.nama||!nv.username||!nv.password||!nv.nfcKey)return;setVisitors([...visitors,{id:Date.now(),nama:nv.nama,username:nv.username,password:nv.password,nfcKey:nv.nfcKey,tarikhDaftar:new Date().toISOString()}]);setNv({nama:'',username:'',password:'',nfcKey:''});};
  const delV=(id)=>{if(id===0)return;setVisitors(visitors.filter(v=>v.id!==id));};
  const fmtD=(iso)=>{if(!iso)return'-';return new Date(iso).toLocaleDateString('ms-MY',{day:'2-digit',month:'2-digit',year:'numeric'});};
  const fmtDT=(iso)=>{if(!iso)return'-';return new Date(iso).toLocaleString('ms-MY',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});};
  const inp={width:'100%',padding:'12px 14px',background:t.inputBg,border:'1px solid '+t.border,borderRadius:'8px',color:t.text,fontSize:'14px',outline:'none',fontFamily:F};
  const lbl={display:'block',fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'6px'};
  const th={padding:'12px 16px',textAlign:'left',fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em'};
  const btnGold={padding:'12px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',border:'none',borderRadius:'8px',color:'#070d1a',fontSize:'14px',fontWeight:700,cursor:'pointer',fontFamily:F,display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'};
  const eyeBtn=()=>({display:'flex',alignItems:'center',gap:'6px',background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.2)',borderRadius:'6px',cursor:'pointer',color:'#c9a84c',padding:'6px 10px',fontSize:'12px',fontFamily:M});
  const now=new Date(); const oneMonthAgo=new Date(now.getFullYear(),now.getMonth()-1,now.getDate());
  const monthHistory=history.filter(h=>new Date(h.tarikh)>=oneMonthAgo);
  return (
    <div style={{padding:'24px',maxWidth:'1200px',margin:'0 auto',paddingBottom:'88px'}} className="md:pb-6">
      <div style={{marginBottom:'24px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'6px'}}>
          <div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.12em'}}>Pentadbiran</div>
          <span style={{fontFamily:M,fontSize:'10px',color:'#c9a84c',background:'rgba(201,168,76,0.1)',padding:'3px 8px',borderRadius:'99px',border:'1px solid rgba(201,168,76,0.2)',textTransform:'uppercase',letterSpacing:'0.1em'}}>ADMIN</span>
        </div>
        <h1 style={{fontSize:'28px',fontWeight:800,color:t.text,letterSpacing:'-0.02em'}}>Panel Pentadbir</h1>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'20px',marginBottom:'20px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'16px'}}>
          <I n="wifi" s={20} c="text-[#c9a84c]" />
          <h2 style={{fontSize:'16px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>ESP32 + NFC INTEGRATION</h2>
          <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:'6px'}}>
            <span style={{width:'8px',height:'8px',borderRadius:'50%',background:esp32?t.green:t.red,display:'inline-block'}} />
            <span style={{fontFamily:M,fontSize:'11px',color:esp32?t.green:t.red}}>{esp32?'CONNECTED':'DISCONNECTED'}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'4px'}}>Endpoint</div><div style={{fontFamily:M,fontSize:'13px',color:t.text}}>http://192.168.1.100:8080/nfc</div></div>
          <div><div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'4px'}}>UID Format</div><div style={{fontFamily:M,fontSize:'13px',color:t.text}}>8-digit hex (e.g. 04A2B3C1)</div></div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'20px'}}>
          <h2 style={{fontSize:'15px',fontWeight:700,color:t.text,marginBottom:'16px',fontFamily:M,letterSpacing:'0.05em'}}>TAMBAH REKOD BARU</h2>
          <form onSubmit={addB} style={{display:'flex',flexDirection:'column',gap:'14px'}}>
            <div><label style={lbl}>Nama</label><input type="text" value={nb.nama} onChange={e=>setNb({...nb,nama:e.target.value})} placeholder="Nama kunci" style={inp} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <div><label style={lbl}>Tempat Rak</label><input type="text" value={nb.rak} onChange={e=>setNb({...nb,rak:e.target.value})} placeholder="cth: RAK-A1" style={inp} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <div><label style={lbl}>NFC Key UID</label><input type="text" value={nb.nfcKey} onChange={e=>setNb({...nb,nfcKey:e.target.value.toUpperCase()})} placeholder="cth: 04A2B3D0" style={{...inp,fontFamily:M}} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <button type="submit" style={btnGold}><I n="plus" s={16} /> Tambah Rekod</button>
          </form>
        </div>
        <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'20px'}}>
          <h2 style={{fontSize:'15px',fontWeight:700,color:t.text,marginBottom:'16px',fontFamily:M,letterSpacing:'0.05em'}}>DAFTAR VISITOR BAHARU</h2>
          <form onSubmit={addV} style={{display:'flex',flexDirection:'column',gap:'14px'}}>
            <div><label style={lbl}>Nama Penuh</label><input type="text" value={nv.nama} onChange={e=>setNv({...nv,nama:e.target.value})} placeholder="Nama penuh pelawat" style={inp} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <div><label style={lbl}>Nama Pengguna</label><input type="text" value={nv.username} onChange={e=>setNv({...nv,username:e.target.value})} placeholder="Username untuk log masuk" style={inp} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <div><label style={lbl}>Kata Laluan</label><div style={{position:'relative'}}>
              <input type={svp?'text':'password'} value={nv.password} onChange={e=>setNv({...nv,password:e.target.value})} placeholder="Kata laluan" style={{...inp,paddingRight:'44px'}} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required />
              <button type="button" onClick={()=>setSvp(!svp)} style={{position:'absolute',right:'10px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:t.muted,padding:'4px'}}><I n={svp?'eyeOff':'eye'} s={18} /></button>
            </div></div>
            <div><label style={lbl}>NFC Key UID <span style={{color:'#c9a84c',fontSize:'9px',marginLeft:'4px'}}>(untuk ESP32)</span></label><input type="text" value={nv.nfcKey} onChange={e=>setNv({...nv,nfcKey:e.target.value.toUpperCase()})} placeholder="cth: 04A0B0V1" style={{...inp,fontFamily:M}} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border} required /></div>
            <button type="submit" style={btnGold}><I n="plus" s={16} /> Daftar Visitor</button>
          </form>
        </div>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',overflow:'hidden',marginBottom:'20px'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid '+t.border,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'8px'}}>
          <h2 style={{fontSize:'15px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>SENARAI VISITOR</h2>
          <div style={{display:'flex',gap:'8px'}}>
            <button onClick={()=>setSvnk(!svnk)} style={eyeBtn()}><I n={svnk?'eyeOff':'eye'} s={14} /> {svnk?'Sembunyi':'Tunjuk'} NFC Key</button>
            <button onClick={()=>setSvps(!svps)} style={eyeBtn()}><I n={svps?'eyeOff':'eye'} s={14} /> {svps?'Sembunyi':'Tunjuk'} Kata Laluan</button>
          </div>
        </div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',minWidth:'700px',borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid '+t.border}}>{['#','Nama Penuh','Username','Kata Laluan','NFC Key','Tarikh Daftar'].map(h=><th key={h} style={th}>{h}</th>)}<th style={{...th,textAlign:'center'}}>Tindakan</th></tr></thead>
            <tbody>
              {visitors.map((v,idx)=>(
                <tr key={v.id} style={{borderBottom:'1px solid '+t.border}}>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{idx+1}</td>
                  <td style={{padding:'12px 16px',fontSize:'14px',color:t.text,fontWeight:500}}>{v.nama}{v.id===0&&<span style={{marginLeft:'8px',fontFamily:M,fontSize:'9px',color:'#c9a84c',background:'rgba(201,168,76,0.1)',padding:'2px 6px',borderRadius:'4px',textTransform:'uppercase'}}>BUILT-IN</span>}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{v.username}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:svps?t.text:t.muted}}>{svps?v.password:'••••••'}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:svnk?t.text:t.muted}}>{svnk?v.nfcKey:'••••••••'}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{fmtD(v.tarikhDaftar)}</td>
                  <td style={{padding:'12px 16px',textAlign:'center'}}><button onClick={()=>delV(v.id)} disabled={v.id===0} style={{background:v.id===0?'transparent':'rgba(224,82,82,0.1)',border:v.id===0?'1px solid '+t.border:'1px solid rgba(224,82,82,0.2)',borderRadius:'6px',cursor:v.id===0?'not-allowed':'pointer',color:v.id===0?t.muted:'#e05252',padding:'6px',display:'inline-flex',opacity:v.id===0?0.4:1}}><I n="trash" s={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',overflow:'hidden',marginBottom:'20px'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid '+t.border,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <h2 style={{fontSize:'15px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>SENARAI KUNCI + NFC KEY</h2>
          <button onClick={()=>setSnk(!snk)} style={eyeBtn()}><I n={snk?'eyeOff':'eye'} s={14} /> {snk?'Sembunyi':'Tunjuk'} NFC Key</button>
        </div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',minWidth:'700px',borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid '+t.border}}>{['#','Nama','Rak','NFC Key','Status','Pengambil'].map(h=><th key={h} style={th}>{h}</th>)}<th style={{...th,textAlign:'center'}}>Tindakan</th></tr></thead>
            <tbody>
              {books.map((b,idx)=>(
                <tr key={b.id} style={{borderBottom:'1px solid '+t.border}}>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{idx+1}</td>
                  <td style={{padding:'12px 16px',fontSize:'14px',color:t.text,fontWeight:500}}>{b.nama}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{b.rak}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:snk?t.text:t.muted}}>{snk?b.nfcKey:'••••••••'}</td>
                  <td style={{padding:'12px 16px'}}><span style={{display:'flex',alignItems:'center',gap:'6px',fontSize:'13px',fontWeight:600,color:b.status==='ada'?t.green:t.red}}><span style={{width:'8px',height:'8px',borderRadius:'50%',background:b.status==='ada'?t.green:t.red,display:'inline-block'}} />{b.status==='ada'?'ADA':'DIAMBIL'}</span></td>
                  <td style={{padding:'12px 16px',fontSize:'13px',color:t.muted}}>{b.pengambil||'-'}</td>
                  <td style={{padding:'12px 16px',textAlign:'center'}}><button onClick={()=>delB(b.id)} style={{background:'rgba(224,82,82,0.1)',border:'1px solid rgba(224,82,82,0.2)',borderRadius:'6px',cursor:'pointer',color:'#e05252',padding:'6px',display:'inline-flex'}}><I n="trash" s={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',overflow:'hidden'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid '+t.border,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'8px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
            <I n="clock" s={20} c="text-[#c9a84c]" />
            <h2 style={{fontSize:'15px',fontWeight:700,color:t.text,fontFamily:M,letterSpacing:'0.05em'}}>TIMELINE HISTORY (1 BULAN)</h2>
          </div>
          <button onClick={()=>exportHistoryExcel(history)} style={{display:'flex',alignItems:'center',gap:'8px',padding:'10px 16px',background:'linear-gradient(135deg,#c9a84c,#a88a3a)',border:'none',borderRadius:'8px',cursor:'pointer',color:'#070d1a',fontSize:'13px',fontWeight:700,fontFamily:F}}><I n="download" s={16} /> Download Excel</button>
        </div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',minWidth:'700px',borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid '+t.border}}>{['#','Tarikh & Masa','Visitor','Kunci','Rak','Tindakan'].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {monthHistory.length===0?(
                <tr><td colSpan={6} style={{padding:'24px 16px',textAlign:'center',fontFamily:M,fontSize:'13px',color:t.muted}}>Tiada rekod dalam 1 bulan terakhir</td></tr>
              ):monthHistory.map((h,idx)=>(
                <tr key={h.id} style={{borderBottom:'1px solid '+t.border}}>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{idx+1}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.text}}>{fmtDT(h.tarikh)}</td>
                  <td style={{padding:'12px 16px',fontSize:'14px',color:t.text,fontWeight:500}}>{h.visitor}</td>
                  <td style={{padding:'12px 16px',fontSize:'14px',color:t.text}}>{h.kunci}</td>
                  <td style={{padding:'12px 16px',fontFamily:M,fontSize:'13px',color:t.muted}}>{h.rak}</td>
                  <td style={{padding:'12px 16px'}}>
                    <span style={{display:'inline-flex',alignItems:'center',gap:'6px',fontSize:'12px',fontWeight:600,padding:'4px 10px',borderRadius:'99px',fontFamily:M,background:h.tindakan==='Pengambilan'?'rgba(224,82,82,0.1)':'rgba(34,197,94,0.1)',color:h.tindakan==='Pengambilan'?t.red:t.green,border:'1px solid '+(h.tindakan==='Pengambilan'?'rgba(224,82,82,0.2)':'rgba(34,197,94,0.2)')}}><I n={h.tindakan==='Pengambilan'?'arrowDown':'arrowUp'} s={12} /> {h.tindakan}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HelpPage({ user }) {
  const { theme: t } = useT();
  const isAdmin = user.role === 'admin';
  const basic = [
    {q:'Bagaimana saya boleh melihat status kunci?',a:'Pergi ke halaman Dashboard. Status kunci ditunjukkan dengan titik hijau (ADA) atau titik merah (DIAMBIL).'},
    {q:'Bagaimana saya mengetahui siapa yang mengambil kunci?',a:'Klik pada status DIAMBIL (titik merah) di jadual Dashboard. Satu tetingkap akan memaparkan nama pengambil dan tarikh serta masa pengambilan.'},
    {q:'Bagaimana saya boleh mencari kunci tertentu?',a:'Gunakan bar carian di Dashboard. Taip nama kunci atau kod rak untuk menapis senarai.'},
  ];
  const tech = [
    {q:'Bagaimana ESP32 NFC Gateway berfungsi?',a:'ESP32 menerima data UID dari pembaca NFC/Arduino melalui siri. Data UID dihantar ke pelayan web ARKIBSYS melalui HTTP POST ke endpoint /nfc. Sistem memadankan UID dengan kunci atau pelawat yang berdaftar.'},
    {q:'Bagaimana format UID NFC Key?',a:'UID ialah 8-digit hexadecimal (cth: 04A2B3C1). Setiap kunci dan pelawat mempunyai UID unik yang didaftarkan oleh pentadbir melalui halaman Admin.'},
  ];
  const faqs = isAdmin ? [...basic, ...tech] : basic;
  return (
    <div style={{padding:'24px',maxWidth:'800px',margin:'0 auto',paddingBottom:'88px'}} className="md:pb-6">
      <div style={{marginBottom:'24px'}}>
        <div style={{fontFamily:M,fontSize:'11px',color:t.muted,textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:'6px'}}>Bantuan</div>
        <h1 style={{fontSize:'28px',fontWeight:800,color:t.text,letterSpacing:'-0.02em'}}>Soalan Lazim</h1>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
        {faqs.map((f,i)=>(
          <div key={i} style={{background:t.cardBg,border:'1px solid '+t.border,borderRadius:'10px',padding:'20px'}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'14px'}}>
              <div style={{width:'32px',height:'32px',borderRadius:'8px',background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.2)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,color:'#c9a84c',fontFamily:M,fontSize:'16px',fontWeight:700}}>?</div>
              <div><h3 style={{fontSize:'15px',fontWeight:700,color:t.text,marginBottom:'6px'}}>{f.q}</h3><p style={{fontSize:'14px',color:t.muted,lineHeight:1.6}}>{f.a}</p></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const { theme: t } = useT();
  const [cur,setCur]=useState('dashboard'), [open,setOpen]=useState(false);
  const [books,setBooksS]=useState([]), [visitors,setVisitorsS]=useState([]), [history,setHistoryS]=useState([]);
  useEffect(()=>{setBooksS(loadB());setVisitorsS(loadV());setHistoryS(loadH());},[]);
  const setBooks=useCallback((u)=>{setBooksS(u);saveB(u);},[]);
  const setVisitors=useCallback((u)=>{setVisitorsS(u);saveV(u);},[]);
  const setHistory=useCallback((u)=>{setHistoryS(u);saveH(u);},[]);
  const isAdmin = user.role === 'admin';
  if (cur === 'admin' && !isAdmin) setCur('dashboard');
  return (
    <ThemeProv>
      <div style={{minHeight:'100dvh',display:'flex',background:t.pageBg,fontFamily:F}}>
        <Sidebar user={user} cur={cur} onNav={setCur} open={open} onClose={()=>setOpen(false)} onLogout={onLogout} />
        <div className="flex-1 flex flex-col" style={{minWidth:0}}>
          <Header user={user} onToggle={()=>setOpen(!open)} />
          <main style={{flex:1,overflowY:'auto'}}>
            {cur==='dashboard' && <DashboardPage user={user} books={books} setBooks={setBooks} history={history} setHistory={setHistory} />}
            {cur==='about' && <AboutPage user={user} />}
            {cur==='admin' && isAdmin && <AdminPage user={user} books={books} setBooks={setBooks} visitors={visitors} setVisitors={setVisitors} history={history} setHistory={setHistory} />}
            {cur==='help' && <HelpPage user={user} />}
          </main>
        </div>
        <BottomNav cur={cur} onNav={setCur} isAdmin={isAdmin} />
      </div>
    </ThemeProv>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  useEffect(() => { const s = loadSess(); if (s) setUser(s); }, []);
  if (!user) return <LoginPage onLogin={u => { setUser(u); saveSess(u); }} />;
  return <Dashboard user={user} onLogout={() => { setUser(null); clearSess(); }} />;
}