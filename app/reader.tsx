'use client';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, PanelLeft, NotebookPen } from 'lucide-react';
import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from '@/components/ui/sidebar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
type Block = { type: string; text: string; latex?: string; html?: string };
type Section = { id: string; title: string; zh: string; chapter: number; source: string; blocks: Block[] };
const chapterInfo: Record<number, {zh:string;en:string;word:string}> = {2:{zh:'第二章 · 行列式',en:'Determinants',word:'TWO'},3:{zh:'第三章 · 线性方程组',en:'Linear Systems',word:'THREE'},4:{zh:'第四章 · 矩阵',en:'Matrices',word:'FOUR'},5:{zh:'第五章 · 二次型',en:'Quadratic Forms',word:'FIVE'},6:{zh:'第六章 · 线性空间',en:'Linear Spaces',word:'SIX'},7:{zh:'第七章 · 线性变换',en:'Linear Transformations',word:'SEVEN'},8:{zh:'第八章* · λ-矩阵',en:'Polynomial Matrices',word:'EIGHT'},9:{zh:'第九章 · 欧几里得空间',en:'Euclidean Spaces',word:'NINE'},10:{zh:'第十章 · 双线性函数与辛空间',en:'Bilinear Functions and Symplectic Spaces',word:'TEN'}};
function Navigation({ sections, current, select }: { sections: Section[]; current: number; select: (i: number) => void }) {
 const { setOpenMobile } = useSidebar();
 return <Sidebar className="lecture-sidebar"><SidebarHeader className="brand"><span className="brand-mark">A</span><div><strong>高等代数</strong><p>ENGLISH BLACKBOARD</p></div></SidebarHeader><SidebarContent>{Array.from(new Set(sections.map(s=>s.chapter))).map(chapter=><SidebarGroup key={chapter}><SidebarGroupLabel>{chapterInfo[chapter]?.zh || `第${chapter}章`}</SidebarGroupLabel><SidebarMenu>{sections.map((s,i)=>s.chapter===chapter?<SidebarMenuItem key={s.id}><SidebarMenuButton className="chapter-link" isActive={i===current} onClick={()=>{select(i);setOpenMobile(false)}}><span className="chapter-number">{String(sections.slice(0,i+1).filter(x=>x.chapter===chapter).length).padStart(2,'0')}</span><span>{s.zh}</span></SidebarMenuButton></SidebarMenuItem>:null)}</SidebarMenu></SidebarGroup>)}</SidebarContent><SidebarFooter className="source-note"><BookOpen size={17}/><p>北大《高等代数》第五版<br/>第二章 §1—§8 · 第三章 §1—§7<br/>第四章 §1—§7 · 第五章 §1—§4<br/>第六章 §1—§8 · 第七章 §1—§9*<br/>第八章* §1—§7 · 第九章 §1—§8*<br/>第十章 §1—§4*<br/>按教材顺序，自主安排进度</p></SidebarFooter></Sidebar>;
}
function MenuButton(){const {toggleSidebar}=useSidebar();return <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="展开或收起目录"><PanelLeft size={20}/></Button>}
export default function LectureReader({ sections }: { sections: Section[] }) {
 const [current,setCurrent]=useState(0); const [mode,setMode]=useState('script'); const [notes,setNotes]=useState(true);
 useEffect(() => {
  function readSection() {
   const id = new URLSearchParams(window.location.search).get('section');
   const index = sections.findIndex(item => item.id === id);
   setCurrent(index < 0 ? 0 : index);
  }
  readSection();
  window.addEventListener('popstate', readSection);
  return () => window.removeEventListener('popstate', readSection);
 }, [sections]);
 const section=sections[current];
 function select(i: number) {
  const url = new URL(window.location.href);
  url.searchParams.set('section', sections[i].id);
  window.history.replaceState(window.history.state, '', url);
  setCurrent(i);
  window.scrollTo({top:0,behavior:'instant'});
 }
 const blocks=section.blocks; const boardBlocks=blocks.filter(b=>b.type==='math'||b.type==='statement'||b.type==='heading'||(notes&&b.type==='cue'));
 function renderBlock(b:Block,i:number){
  if(b.type==='math')return <div key={i} className="equation" tabIndex={0} aria-label="数学公式，可横向滚动" dangerouslySetInnerHTML={{__html:b.html||''}}/>;
  if(b.type==='cue')return notes?<aside className="board-cue" key={i}><NotebookPen size={16}/><span>{b.text.replace(/^板书与节奏\s*/, '')}</span></aside>:null;
  if(b.type==='heading')return <h3 key={i}>{b.text}</h3>;
  if(b.type==='statement')return <p key={i} lang="en" className="board-statement"><strong style={{fontWeight:700}}>{b.text}</strong></p>;
  return <p key={i} lang={/[\u3400-\u9fff]/.test(b.text)?'zh-CN':'en'}>{b.text}</p>;
 }
 return <SidebarProvider style={{'--sidebar-width':'280px'} as React.CSSProperties}><a className="skip-link" href="#lecture-content">跳转到讲稿</a><Navigation sections={sections} current={current} select={select}/><main className="main-surface"><header className="topbar"><div className="breadcrumb"><MenuButton/><span>高等代数英文讲稿</span><span className="crumb-divider">/</span><span>{chapterInfo[section.chapter]?.en || `Chapter ${section.chapter}`}</span></div><span className="duration">Chapter {section.chapter}</span></header><div className="reading-shell" id="lecture-content"><div className="section-eyebrow"><span>CHAPTER {chapterInfo[section.chapter]?.word || section.chapter}</span><span>{String(current+1).padStart(2,'0')} / {String(sections.length).padStart(2,'0')}</span></div><h1>{section.title}</h1><div className="section-meta"><span>{section.zh}</span><span className="meta-dot">·</span><span>{section.source}</span></div><Tabs value={mode} onValueChange={v=>setMode(String(v))} className="reading-tabs"><div className="reading-controls"><TabsList variant="line" aria-label="阅读方式"><TabsTrigger value="script">讲稿与板书</TabsTrigger><TabsTrigger value="board">纯板书</TabsTrigger></TabsList><label className="notes-toggle"><Switch checked={notes} onCheckedChange={setNotes} aria-label="显示中文板书提示"/><span>中文提示</span></label></div><TabsContent value="script"><article className="lecture-prose">{blocks.map(renderBlock)}</article></TabsContent><TabsContent value="board"><article className="lecture-prose board-mode"><div className="board-label">BLACKBOARD / {section.zh}</div>{boardBlocks.length?boardBlocks.map(renderBlock):<p className="empty-board">这一节以口头表达为主，请切换到「讲稿与板书」阅读。</p>}</article></TabsContent></Tabs><nav className="chapter-pagination" aria-label="讲稿章节导航"><Button variant="outline" disabled={current===0} onClick={()=>select(current-1)}><ArrowLeft size={16}/>上一节</Button><span>{current+1} / {sections.length}</span><Button disabled={current===sections.length-1} onClick={()=>select(current+1)}>下一节<ArrowRight size={16}/></Button></nav><footer className="reader-footer">定义、定理与证明<span>按教材章节连续编排 · 自主控制时间</span></footer></div></main></SidebarProvider>;
}

