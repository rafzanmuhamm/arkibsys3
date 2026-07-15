import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
/* ===== Jenis Data ===== */
interface Visitor {
id: string
name: string
nfc_uid: string | null
}
interface ArkibFail {
id: string
name: string
nfc_uid: string | null
status: string
taken_by: string | null
taken_at: string | null
}
const ADMIN_USER = 'admin'
const ADMIN_PASS = 'admin123'
function tarikh(iso?: string | null) {
if (!iso) return '-'
const d = new Date(iso)
return d.toLocaleString('ms-MY', {
day: '2-digit',
month: '2-digit',
year: 'numeric',
hour: '2-digit',
minute: '2-digit',
})
}
export default function App() {
/* ---- Log Masuk ---- */
const [logMasuk, setLogMasuk] = useState(false)
const [user, setUser] = useState('')
const [pw, setPw] = useState('')
/* ---- Data ---- */
const [fails, setFails] = useState([])
const [pelawat, setPelawat] = useState([])
const [muat, setMuat] = useState(true)
/* ---- Antara Muka ---- */
const [halaman, setHalaman] = useState<'papan'>('papan')
const [paparanCari, setCariPapan] = useState('')
const [modPaparan, setMod] = useState<'tarikh' | 'status'>('status')
/* ---- Borang Pelawat ---- */
const [nNama, setNNama] = useState('')
const [nLaluan, setNLaluan] = useState('')
const [nUid, setNUid] = useState('')
/* ---- Borang Fail ---- */
const [fNama, setFNama] = useState('')
const [fUid, setFUid] = useState('')
/* ---- Tindakan Ambil ---- */
const [plhLawat, setPlhLawat] = useState('')
/* ---- ESP32 ---- */
const [espSambung, setEsp] = useState(false)
const isAdmin = true
async function muatSemula() {
setMuat(true)
const [{ data: f }, { data: v }] = await Promise.all([
supabase.from('files').select('*').order('created_at', { ascending: false }),
supabase.from('visitors').select('*').order('created_at'),
])
setFails(f ?? [])
setPelawat(v ?? [])
setMuat(false)
}
useEffect(() => {
muatSemula()
const saluran = supabase
.channel('arkib')
.on('postgres_changes', { event: '*', schema: 'public' }, () => {
muatSemula()
})
.subscribe()
/\* ESP32 Heartbeat Simulation \*/  
const t = setInterval(() =&gt; {  
  const hb = localStorage.getItem('esp\_heartbeat')  
  if (!hb) { setEsp(false); return }  
  const umur = Date.now() - parseInt(hb)  
  setEsp(umur &lt; 10000)  
}, 2000)

return () =&gt; {  
  supabase.removeChannel(saluran)  
  clearInterval(t)  
}  
}, [])
/* ---- Tindakan Ambil Fail ---- */
async function ambil(id: string) {
if (!plhLawat) {
alert('Sila pilih pelawat dahulu.')
return
}
await supabase
.from('files')
.update({
status: 'Diambil',
taken_by: plhLawat,
taken_at: new Date().toISOString(),
})
.eq('id', id)
}
async function pulangkan(id: string) {
await supabase
.from('files')
.update({
status: 'Tersedia',
taken_by: null,
taken_at: null,
})
.eq('id', id)
}
/* ---- CRUD Pelawat ---- */
async function tambahPelawat() {
if (!nNama.trim()) return alert('Isi nama pelawat.')
await supabase.from('visitors').insert({ name: nNama, nfc_uid: nUid || null })
setNNama(''); setNUid('')
muatSemula()
}
async function padamPelawat(id: string) {
if (!confirm('Padam pelawat ini?')) return
await supabase.from('visitors').delete().eq('id', id)
muatSemula()
}
/* ---- CRUD Fail ---- */
async function tambahFail() {
if (!fNama.trim()) return alert('Isi nama fail.')
await supabase.from('files').insert({ name: fNama, nfc_uid: fUid || null })
setFNama(''); setFUid('')
muatSemula()
}
async function padamFail(id: string) {
if (!confirm('Padam fail ini?')) return
await supabase.from('files').delete().eq('id', id)
muatSemula()
}
/* ---- Eksport CSV ---- */
function eksportCsv() {
const namaMap: Record<string,string> = {}
pelawat.forEach(v => { namaMap[v.id] = v.name })
const sebulan = new Date(Date.now() - 30\*24\*60\*60\*1000)  
const rekod = fails.filter(f =&gt; f.taken\_at &amp;&amp; new Date(f.taken\_at) &gt;= sebulan)

let csv = 'Masa,Fail,NFC UID,Pelawat,Status\\n'  
rekod.forEach(r =&gt; {  
  csv += `${r.tarikh},${r.name},${r.nfc\_uid??''}, ${namaMap[r.taken\_by??'']??'-'},${r.status}\\n`  
})

const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })  
const url = URL.createObjectURL(blob)  
const a = document.createElement('a')  
a.href = url  
a.download = 'ARKIBSYS\_Garismasa.csv'  
a.click()  
URL.revokeObjectURL(url)  
}
/* ===================== LOG MASUK ===================== */
if (!logMasuk) {
return (
<div style={{ minHeight: '100vh', background: '#08111f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#e8edf5' }}>
<div style={{ width: 360, padding: 36, background: '#0f2138', borderRadius: 18, borderTop: '3px solid #d4af37', boxShadow: '0 20px 60px rgba(0,0,0,.5)' }}>
<div style={{ textAlign: 'center', marginBottom: 28 }}>
<div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 2 }}>ARKIBSYS</div>
<div style={{ fontSize: 12, opacity: .55, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>Sistem Rak Simpanan</div>
</div>
<input
placeholder="ID Pentadbir"
value={user}
onChange={e => setUser(e.target.value)}
style={medanInput()}
/>
<input
type="password"
placeholder="Kata Laluan"
value={pw}
onChange={e => setPw(e.target.value)}
onKeyDown={e => e.key === 'Enter' && masuk()}
style={medanInput()}
/>
<button onClick={() => {
if (user === ADMIN_USER && pw === ADMIN_PASS) setLogMasuk(true)
else alert('Akaun salah!')
}}
style={{ width: '100%', marginTop: 14, padding: '13px', borderRadius: 10, border: 'none', background: '#d4af37', color: '#08111f', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}
>LOG MASUK</button>
</div>
</div>
)
}
/* ===================== DASHBOARD UTAMA ===================== */
const cari = paparanCari.toLowerCase()
const senaraiDipapar = modPaparan === 'status'
? [...fails].filter(f => !cari || f.name.toLowerCase().includes(cari))
: [...fails].filter(f => f.taken_at && (!cari || f.name.toLowerCase().includes(cari)))
.sort((a,b) => new Date(b.taken_at!).getTime() - new Date(a.taken_at!).getTime())
const namaMap: Record<string,string> = {}
pelawat.forEach(v => { namaMap[v.id] = v.name })
return (
<div style={{ minHeight: '100vh', background: '#08111f', color: '#e8edf5', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
  {/* HEADER */}  
  &lt;header style={{ position: 'sticky', top: 0, zIndex: 50, background: '#0a1830', borderBottom: '1px solid #15233b', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}&gt;  
    &lt;div style={{ display: 'flex', alignItems: 'center', gap: 14 }}&gt;  
      &lt;div style={{ width: 38, height: 38, borderRadius: 10, background: '#d4af37', display: 'grid', placeItems: 'center', fontWeight: 800, color: '#08111f' }}&gt;A&lt;/div&gt;  
      &lt;div&gt;  
        &lt;div style={{ fontWeight: 700, fontSize: 17, letterSpacing: 1 }}&gt;ARKIBSYS&lt;/div&gt;  
        &lt;div style={{ fontSize: 11, opacity: .5, fontFamily: "'JetBrains Mono', monospace" }}&gt;Sistem Rak Simpanan&lt;/div&gt;  
      &lt;/div&gt;  
    &lt;/div&gt;

    {/* STATUS ESP32 */}  
    &lt;div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#11203a', padding: '8px 14px', borderRadius: 999, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}&gt;  
      &lt;div style={{ width: 10, height: 10, borderRadius: '50%', background: espSambung ? '#22c55e' : '#ef4444', boxShadow: \`0 0 8px \${espSambung ? '#22c55e' : '#ef4444'}\`, transition: '.3s' }} /&gt;  
      ESP32 {espSambung ? 'Terhubung' : 'Terputus'}  
    &lt;/div&gt;

    &lt;div style={{ display: 'flex', gap: 10 }}&gt;  
      &lt;span style={{ fontSize: 13, opacity: .65 }}&gt;Selamat datang,&nbsp;&lt;b&gt;ADMIN&lt;/b&gt;&lt;/span&gt;  
      &lt;button onClick={() =&gt; setLogMasuk(false)} style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid #233956', background: 'transparent', color: '#cbd5e1', cursor: 'pointer', fontSize: 12 }}&gt;Keluar&lt;/button&gt;  
    &lt;/div&gt;  
  &lt;/header&gt;

  {/* NAVIGASI (ADMIN SAHAJA) */}  
  {isAdmin &amp;&amp; (  
    &lt;nav style={{ display: 'flex', gap: 6, padding: '10px 28px', background: '#0a1426', overflowX: 'auto' }}&gt;  
      {[['papan','📊 Papan Pemuka'],['lawat','👥 Pelawat'],['fail','📁 Fail / Kunci'],['masa','📅 Garis Masa'],['eksport','⬇️ Eksport']].map(([key,label]) =&gt; (  
        &lt;button key={key} onClick={() =&gt; setHalaman(key)} style={{  
            padding: '8px 16px', whiteSpace: 'nowrap', cursor: 'pointer', borderRadius: 8, fontSize: 13,  
            background: halaman===key ? '#d4af37' : 'transparent',  
            color: halaman===key ? '#08111f' : '#94a3b8',  
            border: halaman===key ? 'none' : '1px solid #1e3050',  
            fontWeight: halaman===key ? 700 : 400,  
        }}&gt;{label}&lt;/button&gt;  
      ))}  
    &lt;/nav&gt;  
  )}

  {/* KANDUNGAN */}  
  &lt;main style={{ maxWidth: 1200, margin: '0 auto', padding: '26px 28px 80px' }}&gt;

    {/* ========== PAPAN PEMUKA ========== */}  
    {halaman==='papan' &amp;&amp; (&lt;div&gt;  
      &lt;div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}&gt;  
        &lt;div&gt;  
          &lt;h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}&gt;Senarai Fail&lt;/div&gt;  
          &lt;p style={{ fontSize: 13, opacity: .55, margin: '4px 0 0' }}&gt;Jumlah: {senaraiDipapar.length}&lt;/p&gt;  
        &lt;/div&gt;  
        &lt;div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}&gt;  
          &lt;input placeholder="🔍 Cari fail..." value={paparanCari} onChange={e=&gt;setCariPapan(e.target.value)} style={kotak()} /&gt;  
          &lt;div style={{ display: 'inline-flex', background:'#11203a',borderRadius:8,padding:4,gap:4}}&gt;  
              &lt;button onClick={()=&gt;setMod('status')} style={tombol(modPaparan==='status')} disabled={!isAdmin}&gt;Status&lt;/button&gt;  
              &lt;button onClick={()=&gt;setMod('tarikh')} style={tombol(modPaparan==='tarikh')} disabled={!isAdmin}&gt;Tarikh&lt;/button&gt;  
          &lt;/div&gt;  
        &lt;/div&gt;  
      &lt;/div&gt;

      {/* PILIH PELAWAT UNTUK AMBIL */}  
      &lt;div style={{ marginBottom: 14, padding: '12px 16px', background: '#0f2138', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}&gt;  
        &lt;label style={{ fontSize: 13, opacity:.75 }}&gt;👤 Pelawat Aktif:&lt;/label&gt;  
        &lt;select value={plhLawat} onChange={e=&gt;setPlhLawat(e.target.value)} style={{ ...kotak(), minWidth:180 }}&gt;  
          &lt;option value=""&gt;- Pilih -&lt;/option&gt;  
          {pelawat.map(v =&gt; &lt;option key={v.id} value={v.id}&gt;{v.name}{isAdmin&amp;&amp;v.nfc\_uid?` (${v.nfc\_uid})`:''}&lt;/option&gt;)}  
        &lt;/select&gt;  
      &lt;/div&gt;

      {/* SENARAI FAIL */}  
      {muat ? &lt;p style={{opacity:.6,textAlign:'center',padding:40}}&gt;Memuatkan...&lt;/p&gt; :  
       &lt;div style={{ display:'grid',gap:10,gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))'}}&gt;  
         {senaraiDipapur.map(f =&gt; {  
           const diambil = f.status !== 'Tersedia'  
           return (  
             &lt;div key={f.id} style={{ background:'#0f2138',borderRadius:12,padding:16,borderLeft:`4px solid ${diambil?'#ef4444':'#22c55e'}`}}&gt;  
               &lt;div style={{fontWeight:600,fontSize:15}}&gt;{f.name}&lt;/div&gt;  
               {isAdmin &amp;&amp; &lt;div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,opacity:.5,marginTop:2}}&gt;UID:{f.nfc\_uid??'-'}&lt;/div&gt;}  
               &lt;div style={{fontSize:12,margin:'8px 0',color:diambil?'#fca5a5':'#86efac'}}&gt;  
                 ● {f.status}  
                 {diambil &amp;&amp; &lt;&gt; · oleh&nbsp;&lt;b&gt;{namaMap[f.taken\_by??'']??'?'}&lt;/b&gt;&lt;br/&gt;}  
                 {diambil &amp;&amp; &lt;span style={{opacity:.6}}&gt;🕒 {tarikh(f.taken\_at)}&lt;/span&gt;}  
               &lt;/div&gt;  
               {!diambil ?  
                 &lt;button onClick={()=&gt;ambil(f.id)} style={btn('#d4af37','#08111f')}&gt;Ambil Fail&lt;/button&gt; :  
                 &lt;button onClick={()=&gt;pulangkan(f.id)} style={btn('#ef4444','#fff')}&gt;Pulangkan&lt;/button&gt;  
               }  
             &lt;/div&gt;  
           )  
         })}  
       &lt;/div&gt;}  
     &lt;/div&gt;)}

    {/* ========== PELAWAT ========== */}  
    {halaman==='lawat' &amp;&amp; (&lt;div&gt;  
      &lt;h2 style={{fontSize:22,fontWeight:700,marginBottom:16}}&gt;Pengurusan Pelawat&lt;/h2&gt;  
      &lt;div style={{background:'#0f2138',padding:16,borderRadius:12,marginBottom:20,display:'flex',gap:8,flexWrap:'wrap'}}&gt;  
        &lt;input placeholder="Nama" value={nNama} onChange={e=&gt;setNNama(e.target.value)} style={kotak()} /&gt;  
        &lt;input placeholder="NFC UID (jika ada)" value={nUid} onChange={e=&gt;setNUid(e.target.value)} style={kotak()} /&gt;  
        &lt;button onClick={tambahPelawat} style={btn('#d4af37','#08111f')}&gt;➕ Tambah&lt;/button&gt;  
      &lt;/div&gt;  
      &lt;jadual ringkas="true"&gt;  
        {pelawat.map(v =&gt; (  
          &lt;div key={v.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 14px',background:'#0f2138',borderRadius:8,marginBottom:6}}&gt;  
            &lt;div&gt;  
              &lt;b&gt;{v.name}&lt;/b&gt;  
              &lt;span style={{marginLeft:10,fontFamily:"'JetBrains Mono',monospace",fontSize:11,opacity:.5}}&gt;UID:{v.nfc\_uid??'-'}&lt;/span&gt;  
            &lt;/div&gt;  
            &lt;button onClick={()=&gt;padamPelawat(v.id)} style={btn('#dc2626','#fff')}&gt;🗑️ Padam&lt;/button&gt;  
          &lt;/div&gt;  
        ))}  
      &lt;/jadua&gt;  
    &lt;/div&gt;)}

    {/* ========== FAIL / KUNCI ========== */}  
    {halaman==='fail' &amp;&amp; (&lt;div&gt;  
      &lt;h2 style={{fontSize:22,fontWeight:700,marginBottom:16}}&gt;Pengurusan Fail / Kunci&lt;/h2&gt;  
      &lt;div style={{background:'#0f2138',padding:16,borderRadius:12,marginBottom:20,display:'flex',gap:8,flexWrap:'wrap'}}&gt;  
        &lt;input placeholder="Nama Fail" value={fNama} onChange={e=&gt;setFNama(e.target.value)} style={kotak()} /&gt;  
        &lt;input placeholder="NFC UID" value={fUid} onChange={e=&gt;setFUid(e.target.value)} style={kotak()} /&gt;  
        &lt;button onClick={tambahFail} style={btn('#d4af37','#08111f')}&gt;➕ Tambah&lt;/button&gt;  
      &lt;/div&gt;  
      {fails.map(f =&gt; (  
        &lt;div key={f.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 14px',background:'#0f2138',borderRadius:8,marginBottom:6}}&gt;  
          &lt;div&gt;  
            &lt;b&gt;{f.name}&lt;/b&gt;  
            &lt;span style={{marginLeft:10,fontFamily:"'JetBrains Mono',monospace",fontSize:11,opacity:.5}}&gt;UID:{f.nfc\_uid??'-'}&lt;/span&gt;  
            &lt;span style={{marginLeft:10,color:f.status==='Tersedia'?'#86efac':'#fca5a5'}}&gt;● {f.status}&lt;/span&gt;  
          &lt;/div&gt;  
          &lt;button onClick={()=&gt;padamFail(f.id)} style={btn('#dc2626','#fff')}&gt;🗑️ Padam&lt;/button&gt;  
        &lt;/div&gt;  
      ))}  
    &lt;/div&gt;)}

    {/* ========== GARIS MASA ========== */}  
    {halaman==='masa' &amp;&amp; (&lt;div&gt;  
      &lt;h2 style={{fontSize:22,fontWeight:700,marginBottom:16}}&gt;Garis Masa Sebulan Terakhir&lt;/h2&gt;  
      &lt;table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}&gt;  
        &lt;thead&gt;&lt;tr style={{textAlign:'left',color:'#94a3b8',borderBottom:'1px solid #1e3050'}}&gt;  
          &lt;th style={{padding:'8px'}}&gt;Masa&lt;/th&gt;&lt;th&gt;Fail&lt;/th&gt;&lt;th&gt;Oleh&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;  
        &lt;/tr&gt;&lt;/thead&gt;  
        &lt;tbody&gt;  
          {fails.filter(f=&gt;f.taken\_at &amp;&amp; new Date(f.taken\_at)&gt;=new Date(Date.now()-2592000000))  
                .sort((a,b)=&gt;new Date(b.taken\_at!).getTime()-new Date(a.taken\_at!).getTime())  
                .map(f =&gt; (  
            &lt;tr key={f.id} style={{borderBottom:'1px solid #13243d'}}&gt;  
              &lt;td style={{padding:'8px',whiteSpace:'nowrap'}}&gt;{tarikh(f.taken\_at)}&lt;/td&gt;  
              &lt;td&gt;{f.name}&lt;/td&gt;  
              &lt;td&gt;{namaMap[f.taken\_by??'']??'-'}&lt;/td&gt;  
              &lt;td style={{color:f.status==='Tersedia'?'#86efac':'#fca5a5'}}&gt;{f.status}&lt;/td&gt;  
            &lt;/tr&gt;  
          ))}  
        &lt;/tbody&gt;  
      &lt;/table&gt;  
    &lt;/div&gt;)}

    {/* ========== EKSPORT ========== */}  
    {halaman==='eksport' &amp;&amp; (&lt;div style={{textAlign:'center',padding:40}}&gt;  
      &lt;h2 style={{fontSize:22,fontWeight:700,marginBottom:8}}&gt;Eksport Garis Masa&lt;/h2&gt;  
      &lt;p style={{opacity:.6,marginBottom:24}}&gt;Muat turun laporan ambil dan pulang selama 1 bulan dalam format CSV (boleh dibuka dengan Excel).&lt;/p&gt;  
      &lt;button onClick={eksportCsv} style={{...btn('#d4af37','#08111f'),fontSize:16,padding:'14px 32px'}}&gt;⬇️ Muat Turun CSV&lt;/button&gt;  
    &lt;/div&gt;)}

  &lt;/main&gt;  
&lt;/div&gt;  
)
/* ===== Fungsi Gaya Boleh Diguna Semula ===== */
function medanInput(){return{kotak()}}
function kotak(){
return { width:'100%',maxWidth:240,padding:'10px 14px',borderRadius:8,border:'1px solid #233956',background:'#0a1426',color:'#e8edf5',outline:'none',fontSize:13 } as const
}
function tombol(aktif:boolean){
return { padding:'6px 14px',border:'none',cursor:'pointer',borderRadius:6,fontSize:12,fontWeight:aktif?700:400,background:aktif?'#d4af37':'transparent',color:aktif?'#08111f':'#94a3b8' } as const
}
function btn(bg:string,warna:string){
return { padding:'8px 16px',borderRadius:8,border:'none',background:bg,color:warna,cursor:'pointer',fontWeight:600,fontSize:13 } as const
}
}
