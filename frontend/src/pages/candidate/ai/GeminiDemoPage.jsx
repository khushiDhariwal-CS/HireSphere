import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useToast } from '../../../hooks/useToast';

const tools = {
  resume: 'Résumé analyzer', match: 'Job matching', questions: 'Interview questions',
  evaluation: 'Interview feedback', cover: 'Cover letter', gap: 'Skill gap', roadmap: 'Career roadmap',
};
const labels = key => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, x => x.toUpperCase());
const Result = ({ value }) => {
  if (Array.isArray(value)) return <ul className="space-y-2 list-disc pl-5">{value.map((x,i) => <li key={i}><Result value={x}/></li>)}</ul>;
  if (value && typeof value === 'object') return <div className="space-y-3">{Object.entries(value).filter(([key])=>!['aiProvider','fictionalDemo','id'].includes(key)).map(([key,item])=><div key={key}><p className="font-semibold text-slate-900">{labels(key)}</p><div className="text-slate-600 whitespace-pre-wrap break-words"><Result value={item}/></div></div>)}</div>;
  return <span>{String(value)}</span>;
};

export const GeminiDemoPage = () => {
  const [tool,setTool] = useState('resume');
  const [loading,setLoading] = useState(false);
  const [result,setResult] = useState(null);
  const { toast } = useToast();
  const run = async () => {
    setLoading(true); setResult(null);
    try { const {data} = await api.post('/ai/demo/'+tool); setResult(data.data); }
    catch(err){toast({title:'Could not generate demonstration',message:err.message,type:'error'});}
    finally {setLoading(false);}
  };
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-bold text-slate-900">Gemini AI Lab</h1><p className="mt-1 text-sm text-slate-500">Explore the seven career tools using built-in fictional examples.</p></div>
    <Card className="space-y-4">
      <p className="text-sm text-slate-600">This free-tier demo sends only fixed fictional inputs to Google Gemini. Uploaded résumés, account details and custom answers stay in the app. Google may use demo inputs and outputs to improve its services.</p>
      <label className="block text-sm font-medium text-slate-700" htmlFor="demo-tool">Choose a sample tool</label>
      <select id="demo-tool" value={tool} disabled={loading} onChange={e=>{setTool(e.target.value);setResult(null);}} className="w-full max-w-sm rounded-xl border border-slate-200 px-3 py-2 text-sm">{Object.entries(tools).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select>
      <div><Button onClick={run} loading={loading}><Sparkles className="h-4 w-4"/> Generate demo sample</Button></div>
    </Card>
    {result && <Card className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold text-slate-900">{tools[tool]} sample</h2><span className="rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-semibold">{result.aiProvider==='google-gemini'?'Google Gemini':'Local heuristic fallback'}</span></div><p className="text-xs text-slate-500">Fictional demonstration; not an actual hiring assessment.</p><Result value={result}/></Card>}
  </div>;
};
