import { FileText, Target, MessageSquare, Mail, TrendingUp, Compass, Sparkles } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { LinkButton } from '../../../components/common/Button';

const tools = [
  ['resume-analyzer','Résumé feedback','See where your sample résumé could improve.',FileText],
  ['job-matcher','Find your fit','Compare your skills with a role’s requirements.',Target],
  ['mock-interview','Interview practice','Practice role-specific questions before your interview.',MessageSquare],
  ['cover-letter','Cover letter','Draft a clearer introduction for a role.',Mail],
  ['skill-gap','Skills gap','Find skills to focus on next.',TrendingUp],
  ['career-roadmap','Career roadmap','Break your next move into realistic steps.',Compass],
  ['gemini-demo','Gemini Lab','Explore predefined fictional examples. Provider fallback is explicitly labeled.',Sparkles],
];
export const CareerToolsPage = () => <div className="space-y-6" data-figma-node="3:467"><div><h1 className="hs-page-title">Build confidence, step by step.</h1><p className="mt-2 text-slate-600">Private, practical career guidance. No pressure, no hidden scores.</p></div><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{tools.map(([to,title,description,Icon])=><Card key={to} className="flex flex-col items-start gap-3 shadow-none"><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={21}/></span><h2 className="text-xl font-bold">{title}</h2><p className="flex-1 text-sm text-slate-600">{description}</p><LinkButton to={`/candidate/ai/${to}`} variant="secondary">Open tool</LinkButton></Card>)}</div></div>;
