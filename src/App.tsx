import { useMemo, useState } from 'react';
import { BookOpen, Clapperboard, FileText, Gauge, Languages, Mic2, Plus, Search, ShieldCheck, Sparkles, Film, ChevronRight, CheckCircle2, Clock3 } from 'lucide-react';
import type { Episode, Scene, Series, SeriesType } from './lib/types';
import { loadEpisodes, loadSeries, saveEpisodes, saveSeries, uid } from './lib/store';

type Tab = 'overview' | 'series' | 'episodes' | 'script' | 'rights';
const statusLabel = (s: string) => s.replace(/_/g, ' ');

export default function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [series, setSeries] = useState<Series[]>(loadSeries);
  const [episodes, setEpisodes] = useState<Episode[]>(loadEpisodes);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState(episodes[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const [showSeriesForm, setShowSeriesForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<SeriesType>('anime_continuation');
  const [newStatus, setNewStatus] = useState<Series['sourceStatus']>('permission_pending');
  const [notice, setNotice] = useState('');

  const selectedEpisode = episodes.find(e => e.id === selectedEpisodeId) ?? episodes[0];
  const selectedSeries = series.find(s => s.id === selectedEpisode?.seriesId);
  const pending = episodes.filter(e => e.approval !== 'approved').length;
  const totalScenes = episodes.reduce((n, e) => n + e.scenes.length, 0);

  function updateSeries(next: Series[]) { setSeries(next); saveSeries(next); }
  function updateEpisodes(next: Episode[]) { setEpisodes(next); saveEpisodes(next); }
  function updateScene(sceneId: string, patch: Partial<Scene>) {
    if (!selectedEpisode) return;
    const next = episodes.map(ep => ep.id !== selectedEpisode.id ? ep : { ...ep, approval: 'needs_review' as const, updatedAt: new Date().toISOString(), scenes: ep.scenes.map(sc => sc.id === sceneId ? { ...sc, ...patch, approval: patch.approval ?? 'needs_review' } : sc) });
    updateEpisodes(next);
  }
  function approveEpisode() {
    if (!selectedEpisode) return;
    const incomplete = selectedEpisode.scenes.some(s => !s.sourceNote.trim() || s.approval !== 'approved');
    if (incomplete) { setNotice('Approve each scene and complete its source/rights note before approving the episode.'); return; }
    updateEpisodes(episodes.map(e => e.id === selectedEpisode.id ? { ...e, approval: 'approved', updatedAt: new Date().toISOString() } : e));
    setNotice('Episode approved for the next production stage.');
  }
  function addSeries() {
    if (!newTitle.trim()) return;
    const item: Series = { id: uid('series'), title: newTitle.trim(), type: newType, description: 'New project — add source notes and continuity details.', sourceStatus: newStatus, createdAt: new Date().toISOString() };
    updateSeries([item, ...series]); setNewTitle(''); setShowSeriesForm(false); setTab('series');
  }
  const filteredSeries = useMemo(() => series.filter(s => s.title.toLowerCase().includes(query.toLowerCase())), [series, query]);

  const nav: { id: Tab; label: string; icon: typeof Gauge }[] = [
    { id: 'overview', label: 'Dashboard', icon: Gauge }, { id: 'series', label: 'Series library', icon: BookOpen }, { id: 'episodes', label: 'Episodes', icon: Film }, { id: 'script', label: 'Script studio', icon: FileText }, { id: 'rights', label: 'Rights & assets', icon: ShieldCheck },
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Clapperboard size={21}/></div><div><strong>ANIME STORY</strong><span>STUDIO</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.id} className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}><item.icon size={17}/><span>{item.label}</span>{tab === item.id && <ChevronRight size={15} className="nav-chevron"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="local-chip"><span className="pulse"/> Local project mode</div><p>Manual approval is enabled. Nothing is published automatically.</p><div className="version">MVP · 0.1.0</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{nav.find(n => n.id === tab)?.label}</strong></div><div className="top-actions"><span className="language-pill"><Languages size={14}/> EN + हिंदी</span><span className="avatar">AS</span></div></header>
      <div className="content">
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}>Dismiss</button></div>}
        {tab === 'overview' && <>
          <div className="page-heading"><div><div className="eyebrow">YOUR CREATIVE WORKSPACE</div><h1>Production overview</h1><p>Plan the story, review every scene and build your next narrated episode.</p></div><button className="primary-btn" onClick={() => { setShowSeriesForm(true); setTab('series'); }}><Plus size={16}/> New series</button></div>
          <section className="stat-grid"><Stat icon={<BookOpen/>} label="Series" value={String(series.length).padStart(2,'0')} detail="Across both formats"/><Stat icon={<Clapperboard/>} label="Episodes" value={String(episodes.length).padStart(2,'0')} detail="In your workspace"/><Stat icon={<Clock3/>} label="Awaiting review" value={String(pending).padStart(2,'0')} detail="Manual approval required"/><Stat icon={<FileText/>} label="Story scenes" value={String(totalScenes).padStart(2,'0')} detail="English + Hindi scripts"/></section>
          <div className="section-row"><div><h2>Continue production</h2><p>Pick up where you left off.</p></div><button className="text-btn" onClick={() => setTab('episodes')}>All episodes <ChevronRight size={15}/></button></div>
          <div className="project-grid">{episodes.slice(0,3).map(ep => { const s = series.find(x => x.id === ep.seriesId); return <button className="project-card" key={ep.id} onClick={() => { setSelectedEpisodeId(ep.id); setTab('script'); }}><div className="project-art"><div className="art-orbit"/><Sparkles size={25}/><span>{s?.type === 'anime_continuation' ? 'ANIME CONTINUATION' : 'MANGA / MANHWA'}</span></div><div className="project-info"><div className="card-meta"><span>{s?.title ?? 'Unknown series'}</span><Status status={ep.approval}/></div><h3>{ep.title}</h3><p>{ep.arc} · {ep.targetMinutes} min target</p><div className="card-footer"><span>{ep.scenes.length} scenes</span><span>Open studio <ChevronRight size={14}/></span></div></div></button>; })}</div>
          <div className="bottom-grid"><section className="panel"><div className="panel-heading"><div><h2>Production workflow</h2><p>Human review gates at every stage</p></div><span className="small-tag">MVP</span></div><WorkflowRow icon={<BookOpen/>} title="Source & continuity" detail="Record source references and canon notes" state="Ready to configure"/><WorkflowRow icon={<FileText/>} title="Script review" detail="Edit bilingual narration scene by scene" state="Available"/><WorkflowRow icon={<Mic2/>} title="Voice generation" detail="Connect a text-to-speech provider" state="Planned"/><WorkflowRow icon={<Film/>} title="Local video rendering" detail="FFmpeg timeline and MP4 export" state="Planned"/></section><section className="panel rights-panel"><div className="rights-icon"><ShieldCheck size={21}/></div><h2>Rights-first production</h2><p>Track permissions and asset licences before any video can be marked ready for export.</p><button className="outline-btn" onClick={() => setTab('rights')}>Review rights checklist <ChevronRight size={14}/></button></section></div>
        </>}

        {tab === 'series' && <>
          <div className="page-heading"><div><div className="eyebrow">STORY CATALOGUE</div><h1>Series library</h1><p>Keep anime continuations and manga/manhwa projects organized.</p></div><button className="primary-btn" onClick={() => setShowSeriesForm(v => !v)}><Plus size={16}/> Add series</button></div>
          {showSeriesForm && <section className="panel form-panel"><h2>Create a series project</h2><div className="form-grid"><label>Series title<input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Enter a series name"/></label><label>Project type<select value={newType} onChange={e => setNewType(e.target.value as SeriesType)}><option value="anime_continuation">Anime continuation</option><option value="manga_manwha">Manga / Manhwa storytelling</option></select></label><label>Source / rights status<select value={newStatus} onChange={e => setNewStatus(e.target.value as Series['sourceStatus'])}><option value="permission_pending">Permission pending</option><option value="licensed">Licensed / authorized</option><option value="original">Original work</option><option value="commentary_only">Commentary / review only</option></select></label></div><div className="form-actions"><button className="outline-btn" onClick={() => setShowSeriesForm(false)}>Cancel</button><button className="primary-btn" onClick={addSeries}>Create series</button></div></section>}
          <div className="toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your series..."/></div><span>{filteredSeries.length} projects</span></div>
          <div className="series-list">{filteredSeries.map(s => <div className="series-row" key={s.id}><div className="series-icon"><BookOpen size={21}/></div><div className="series-copy"><h3>{s.title}</h3><p>{s.type === 'anime_continuation' ? 'Anime continuation' : 'Manga / Manhwa'} · {s.description}</p></div><span className={`rights-status ${s.sourceStatus}`}>{statusLabel(s.sourceStatus)}</span><button className="icon-btn" title="Create episode" onClick={() => { const ep: Episode = { id: uid('episode'), seriesId: s.id, title: 'New episode draft', arc: 'New arc', chapterRange: 'Add source reference', targetMinutes: 17, approval: 'draft', updatedAt: new Date().toISOString(), scenes: [] }; updateEpisodes([ep,...episodes]); setSelectedEpisodeId(ep.id); setTab('script'); }}> <Plus size={17}/></button></div>)}</div>
        </>}

        {tab === 'episodes' && <><div className="page-heading"><div><div className="eyebrow">PRODUCTION QUEUE</div><h1>Episodes</h1><p>Every episode stays in draft or review until you approve it.</p></div></div><div className="episode-table"><div className="table-head"><span>EPISODE</span><span>SERIES / ARC</span><span>SCENES</span><span>STATUS</span><span/></div>{episodes.map(ep => <button className="table-row" key={ep.id} onClick={() => { setSelectedEpisodeId(ep.id); setTab('script'); }}><span><strong>{ep.title}</strong><small>{ep.targetMinutes} min target</small></span><span>{series.find(s => s.id === ep.seriesId)?.title ?? 'Unknown'}<small>{ep.arc}</small></span><span>{ep.scenes.length}</span><span><Status status={ep.approval}/></span><ChevronRight size={16}/></button>)}</div></>}

        {tab === 'script' && <><div className="page-heading"><div><div className="eyebrow">BILINGUAL SCRIPT WORKSPACE</div><h1>Script studio</h1><p>Edit narration, scene direction and evidence before approving an episode.</p></div>{selectedEpisode && <button className="primary-btn" onClick={approveEpisode}><CheckCircle2 size={16}/> Approve episode</button>}</div>
          {!selectedEpisode ? <div className="empty-state">Create a series and episode to begin.</div> : <><div className="script-toolbar"><div><strong>{selectedEpisode.title}</strong><span>{selectedSeries?.title ?? 'Series not found'} · {selectedEpisode.arc}</span></div><div className="script-target">Target <strong>{selectedEpisode.targetMinutes} min</strong></div></div><div className="scene-list">{selectedEpisode.scenes.length === 0 && <div className="empty-state">This episode has no scenes yet. Add a scene to start drafting.</div>}{selectedEpisode.scenes.map((scene, i) => <section className="scene-card" key={scene.id}><div className="scene-header"><div className="scene-number">{String(i+1).padStart(2,'0')}</div><div className="scene-title"><strong>{scene.heading}</strong><span>Scene {i+1} · Review required</span></div><Status status={scene.approval}/></div><div className="script-fields"><label><span><Languages size={14}/> English narration</span><textarea value={scene.narrationEn} onChange={e => updateScene(scene.id,{narrationEn:e.target.value})} rows={4}/></label><label><span><Languages size={14}/> Hindi narration</span><textarea value={scene.narrationHi} onChange={e => updateScene(scene.id,{narrationHi:e.target.value})} rows={4}/></label></div><div className="scene-bottom"><label>Visual direction<input value={scene.visualPlan} onChange={e => updateScene(scene.id,{visualPlan:e.target.value})}/></label><label>Source / rights note<input value={scene.sourceNote} onChange={e => updateScene(scene.id,{sourceNote:e.target.value})} placeholder="Citation, licence, permission or original-asset note"/></label></div><div className="scene-actions"><button className="text-btn" onClick={() => updateScene(scene.id,{approval:'approved'})}><CheckCircle2 size={14}/> Approve scene</button><button className="text-btn muted" onClick={() => updateScene(scene.id,{approval:'rejected'})}>Send back for revision</button></div></section>)}<button className="add-scene-btn" onClick={() => { const scene: Scene = { id: uid('scene'), order: selectedEpisode.scenes.length+1, heading: 'New scene', narrationEn: '', narrationHi: '', visualPlan: '', sourceNote: '', approval: 'draft' }; updateEpisodes(episodes.map(ep => ep.id === selectedEpisode.id ? {...ep, scenes:[...ep.scenes,scene], approval:'needs_review'} : ep)); }}> <Plus size={16}/> Add scene</button></div></>}
        </>}

        {tab === 'rights' && <><div className="page-heading"><div><div className="eyebrow">PUBLISHING SAFEGUARDS</div><h1>Rights & asset register</h1><p>Keep a clear record of what you are allowed to use.</p></div></div><section className="panel rights-checklist"><div className="rights-intro"><ShieldCheck size={24}/><div><h2>Rights-first export checklist</h2><p>This MVP records the policy. Automated export enforcement will be added with the rendering module.</p></div></div>{['Every visual has a known source and creator.','Licence or written permission covers the intended use.','Commercial use and monetization terms have been checked.','Music, sound effects and fonts have suitable licences.','Commentary is original and does not reproduce the source as a substitute.','Final video has been reviewed for copyright and platform-policy risks.'].map((t,i)=><label className="check-row" key={i}><input type="checkbox"/><span>{t}</span></label>)}</section><div className="notice warning"><span>Important: a fair-use/fair-dealing disclaimer is not a licence. Copyright exceptions depend on the facts and jurisdiction. Do not upload full copyrighted chapters or use artwork without a valid basis.</span></div></>}
      </div>
      <footer className="footer"><span>Anime Story Studio · Local MVP</span><span>Manual review enabled <span className="footer-dot"/></span></footer>
    </main>
  </div>;
}

function Stat({icon,label,value,detail}:{icon:React.ReactNode;label:string;value:string;detail:string}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{detail}</small></div>; }
function Status({status}:{status:string}) { return <span className={`status status-${status}`}><i/>{statusLabel(status)}</span>; }
function WorkflowRow({icon,title,detail,state}:{icon:React.ReactNode;title:string;detail:string;state:string}) { return <div className="workflow-row"><span className="workflow-icon">{icon}</span><div><strong>{title}</strong><small>{detail}</small></div><span className="workflow-state">{state}</span></div>; }
