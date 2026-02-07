
import React, { useState, useCallback, useMemo } from 'react';
import { 
  LayoutGrid, 
  Code2, 
  FileSearch, 
  Zap, 
  History, 
  Bug, 
  ShieldAlert, 
  CheckCircle2,
  ChevronRight,
  Database,
  Terminal,
  Activity,
  Layers,
  ArrowRight,
  Coffee,
  Flame,
  Wind,
  Target
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ViewState, FileData, AuditResult, IssueSeverity, DeveloperMood } from './types';
import { auditLegacyCode } from './services/geminiService';

// Mock Data for initial view
const MOCK_FILES: FileData[] = [
  { 
    name: 'db_connection.php', 
    language: 'php', 
    content: '<?php\n// Old connection script\n$conn = mysql_connect("localhost", "root", "password");\nif (!$conn) {\n    die("Could not connect: " . mysql_error());\n}\n// TODO: Add more queries\n?>' 
  },
  { 
    name: 'legacy_app.js', 
    language: 'javascript', 
    content: 'function processData(d) {\n  var results = [];\n  for(var i=0; i<d.length; i++) {\n    if(d[i].active == true) {\n      results.push(d[i]);\n    }\n  }\n  return results;\n}\n\n// Global variables are fine right?\nvar app_state = "init";' 
  }
];

const MOOD_CONFIG: Record<DeveloperMood, { color: string; icon: React.ReactNode; label: string }> = {
  'Flow': { color: 'emerald', icon: <Wind size={16} />, label: 'Focused Flow' },
  'Chaos': { color: 'red', icon: <Flame size={16} />, label: 'Deep Refactoring' },
  'Zen': { color: 'cyan', icon: <Coffee size={16} />, label: 'Coffee & Chill' },
  'Grind': { color: 'amber', icon: <Target size={16} />, label: 'Bug Hunting' },
  'Init': { color: 'indigo', icon: <Terminal size={16} />, label: 'Ready to Scan' }
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [selectedFile, setSelectedFile] = useState<FileData | null>(MOCK_FILES[0]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResults, setAuditResults] = useState<Record<string, AuditResult>>({});
  const [history, setHistory] = useState<AuditResult[]>([]);
  const [mood, setMood] = useState<DeveloperMood>('Init');

  const activeAudit = selectedFile ? auditResults[selectedFile.name] : null;

  const handleAudit = async () => {
    if (!selectedFile) return;
    
    setIsAuditing(true);
    try {
      const result = await auditLegacyCode(selectedFile.name, selectedFile.content, selectedFile.language);
      setAuditResults(prev => ({ ...prev, [selectedFile.name]: result }));
      setHistory(prev => [result, ...prev]);
      setCurrentView('audit');
      if (result.techDebtScore > 70) setMood('Chaos');
      else if (result.techDebtScore < 30) setMood('Flow');
      else setMood('Grind');
    } catch (error) {
      console.error("Audit failed", error);
      alert("Failed to audit code. Check API key or connection.");
    } finally {
      setIsAuditing(false);
    }
  };

  const dashboardData = useMemo(() => {
    return history.map(h => ({
      name: h.fileName,
      debt: h.techDebtScore,
      issues: h.issues.length
    }));
  }, [history]);

  const severityData = useMemo(() => {
    if (!activeAudit) return [];
    const counts = activeAudit.issues.reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [activeAudit]);

  const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

  const moodColorClass = useMemo(() => {
    switch(mood) {
      case 'Flow': return 'from-emerald-500/10';
      case 'Chaos': return 'from-red-500/10';
      case 'Zen': return 'from-cyan-500/10';
      case 'Grind': return 'from-amber-500/10';
      default: return 'from-indigo-500/10';
    }
  }, [mood]);

  return (
    <div className={`flex h-screen bg-zinc-950 text-zinc-300 font-sans selection:bg-indigo-500/30 transition-colors duration-1000 relative overflow-hidden`}>
      {/* Animated Background Decor */}
      <div className={`absolute inset-0 bg-gradient-to-tr ${moodColorClass} to-transparent pointer-events-none transition-all duration-1000`} />
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Sidebar Navigation */}
      <nav className="w-64 border-r border-zinc-800 flex flex-col p-4 space-y-8 bg-zinc-900/50 backdrop-blur-xl z-20">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white tracking-tight">RefactorPro</span>
        </div>

        <div className="space-y-1">
          <NavItem 
            icon={<LayoutGrid size={18} />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')} 
          />
          <NavItem 
            icon={<FileSearch size={18} />} 
            label="Security Audit" 
            active={currentView === 'audit'} 
            onClick={() => setCurrentView('audit')} 
          />
          <NavItem 
            icon={<History size={18} />} 
            label="Refactor History" 
            active={currentView === 'history'} 
            onClick={() => setCurrentView('history')} 
          />
        </div>

        <div className="flex-1 flex flex-col justify-end">
          <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
            <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Project Files</h4>
            <div className="space-y-2">
              {MOCK_FILES.map(file => (
                <button
                  key={file.name}
                  onClick={() => setSelectedFile(file)}
                  className={`flex items-center w-full space-x-2 px-3 py-2 rounded-lg text-sm transition-all ${selectedFile?.name === file.name ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-zinc-800 text-zinc-400'}`}
                >
                  <Code2 size={14} />
                  <span className="truncate">{file.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-medium text-white">
              {currentView.charAt(0).toUpperCase() + currentView.slice(1)}
            </h2>
            {selectedFile && (
              <div className="flex items-center text-zinc-500 text-sm">
                <ChevronRight size={14} className="mx-2" />
                <span>{selectedFile.name}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-6">
            <MoodDisplay mood={mood} onMoodChange={setMood} />
            <button 
              onClick={handleAudit}
              disabled={isAuditing || !selectedFile}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full font-medium transition-all ${isAuditing ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}`}
            >
              {isAuditing ? (
                <>
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span>Auditing...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Run Audit</span>
                </>
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {currentView === 'dashboard' && <DashboardView data={dashboardData} recent={history} currentMood={mood} />}
          {currentView === 'audit' && selectedFile && (
            <AuditContentView 
              file={selectedFile} 
              audit={activeAudit} 
              isAuditing={isAuditing} 
              severityData={severityData}
              colors={COLORS}
            />
          )}
          {currentView === 'history' && <HistoryView history={history} />}
        </div>
      </main>
    </div>
  );
};

const MoodDisplay: React.FC<{ mood: DeveloperMood; onMoodChange: (m: DeveloperMood) => void }> = ({ mood, onMoodChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all group"
      >
        <div className="p-1 rounded-md text-zinc-400 group-hover:text-zinc-200">
          {MOOD_CONFIG[mood].icon}
        </div>
        <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-200">{MOOD_CONFIG[mood].label}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
          {(Object.keys(MOOD_CONFIG) as DeveloperMood[]).filter(m => m !== 'Init').map((m) => (
            <button
              key={m}
              onClick={() => {
                onMoodChange(m);
                setIsOpen(false);
              }}
              className={`flex items-center space-x-3 w-full px-3 py-2 rounded-lg text-sm transition-all ${mood === m ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200'}`}
            >
              <div className={`text-${MOOD_CONFIG[m].color}-500`}>{MOOD_CONFIG[m].icon}</div>
              <span>{m}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center space-x-3 w-full px-3 py-2.5 rounded-xl transition-all duration-200 group ${active ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'}`}
  >
    <div className={`${active ? 'text-indigo-500' : 'group-hover:text-zinc-300'}`}>
      {icon}
    </div>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const DashboardView: React.FC<{ data: any[], recent: AuditResult[], currentMood: DeveloperMood }> = ({ data, recent, currentMood }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="flex items-center justify-between mb-2">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">System Overview</h1>
        <p className="text-zinc-500 text-sm">Real-time legacy health metrics and developer insights.</p>
      </div>
      <div className={`px-4 py-2 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center space-x-3`}>
        <div className={`text-${MOOD_CONFIG[currentMood].color}-500`}>{MOOD_CONFIG[currentMood].icon}</div>
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Current Vibe: <span className="text-white ml-1">{currentMood}</span></span>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard 
        label="Total Audited Files" 
        value={data.length.toString()} 
        icon={<Database className="text-blue-500" />} 
        trend="+100% since start"
      />
      <StatCard 
        label="Average Tech Debt" 
        value={data.length ? (data.reduce((a, b) => a + b.debt, 0) / data.length).toFixed(1) + '%' : '0%'} 
        icon={<Activity className="text-red-500" />} 
        trend="Across current projects"
      />
      <StatCard 
        label="Critical Bugs Found" 
        value={data.reduce((a, b) => a + b.issues, 0).toString()} 
        icon={<Bug className="text-orange-500" />} 
        trend="Requiring refactor"
      />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <h3 className="text-sm font-semibold text-zinc-400 mb-6 flex items-center">
          <Activity size={16} className="mr-2 text-indigo-500" /> Technical Debt Overview
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                itemStyle={{ color: '#a1a1aa' }}
              />
              <Bar dataKey="debt" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-zinc-400 mb-4 flex items-center">
          <History size={16} className="mr-2 text-indigo-500" /> Recent Refactors
        </h3>
        <div className="space-y-4">
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-600">
              <Zap size={48} className="mb-4 opacity-10" />
              <p>No refactor history yet. Start by auditing a file.</p>
            </div>
          ) : (
            recent.slice(0, 5).map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30 border border-zinc-800/50 hover:bg-zinc-800/50 transition-all cursor-pointer">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${r.techDebtScore > 50 ? 'bg-red-500' : 'bg-emerald-500'}`} />
                  <span className="text-sm text-zinc-300 font-medium">{r.fileName}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-xs text-zinc-500">{r.issues.length} issues</span>
                  <div className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 uppercase font-bold">
                    {r.language}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </div>
);

const StatCard: React.FC<{ label: string, value: string, icon: React.ReactNode, trend: string }> = ({ label, value, icon, trend }) => (
  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl hover:border-zinc-700 transition-colors group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 rounded-xl bg-zinc-800 group-hover:bg-zinc-700 transition-colors">
        {icon}
      </div>
      <div className="text-xs text-zinc-500 font-medium">{trend}</div>
    </div>
    <div className="text-2xl font-bold text-white mb-1 tracking-tight">{value}</div>
    <div className="text-xs text-zinc-500 uppercase tracking-widest font-semibold">{label}</div>
  </div>
);

const AuditContentView: React.FC<{ 
  file: FileData, 
  audit: AuditResult | null, 
  isAuditing: boolean,
  severityData: any[],
  colors: string[]
}> = ({ file, audit, isAuditing, severityData, colors }) => {
  const [activeTab, setActiveTab] = useState<'source' | 'refactored'>('source');

  if (isAuditing) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <Terminal className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400 w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Auditing Legacy Modules</h3>
          <p className="text-zinc-500 max-w-sm">Gemini is analyzing logic flows, identifying security gaps, and preparing refactoring suggestions...</p>
        </div>
      </div>
    );
  }

  if (!audit) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
        <div className="p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 border-dashed max-w-lg">
          <FileSearch size={64} className="mx-auto text-zinc-700 mb-6" />
          <h3 className="text-xl font-bold text-white mb-2">Ready to audit {file.name}</h3>
          <p className="text-zinc-500 mb-8">Choose a legacy file from the sidebar and run the automated audit to identify critical bugs and maintenance debt.</p>
          <div className="flex justify-center">
            <div className="inline-flex items-center space-x-3 text-sm text-zinc-400 px-4 py-2 bg-zinc-800 rounded-full">
              <Code2 size={14} />
              <span>Language: <span className="text-indigo-400 font-bold uppercase">{file.language}</span></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col h-[600px]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-950/40">
              <div className="flex space-x-1">
                <button 
                  onClick={() => setActiveTab('source')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'source' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  SOURCE CODE
                </button>
                <button 
                  onClick={() => setActiveTab('refactored')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 ${activeTab === 'refactored' ? 'bg-indigo-600/20 text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <CheckCircle2 size={12} />
                  <span>REFACTORED</span>
                </button>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-[10px] font-mono text-zinc-600">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-zinc-950 p-6 font-mono text-sm leading-relaxed">
              <pre className="text-zinc-300 selection:bg-indigo-500/40">
                {activeTab === 'source' ? file.content : audit.refactoredCode}
              </pre>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center">
              <ShieldAlert className="mr-2 text-orange-500" size={20} />
              Identified Issues ({audit.issues.length})
            </h3>
            <div className="grid gap-4">
              {audit.issues.map(issue => (
                <div key={issue.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl hover:border-zinc-700 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                        issue.severity === IssueSeverity.CRITICAL ? 'bg-red-500/20 text-red-500' :
                        issue.severity === IssueSeverity.WARNING ? 'bg-orange-500/20 text-orange-500' :
                        'bg-blue-500/20 text-blue-500'
                      }`}>
                        {issue.severity}
                      </span>
                      <span className="text-zinc-500 text-xs font-mono">Line {issue.line}</span>
                    </div>
                  </div>
                  <h4 className="text-white font-medium mb-1">{issue.description}</h4>
                  <p className="text-zinc-500 text-sm mb-4 leading-relaxed">{issue.suggestion}</p>
                  <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 font-mono text-xs text-indigo-400">
                    <span className="text-zinc-600 mr-2">FIX:</span>
                    {issue.suggestion.split('. ')[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Debt Score</h4>
            <div className="flex items-center justify-between">
              <div className="text-4xl font-black text-white">{audit.techDebtScore}%</div>
              <div className={`p-2 rounded-full ${audit.techDebtScore > 50 ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                {audit.techDebtScore > 50 ? <ShieldAlert /> : <CheckCircle2 />}
              </div>
            </div>
            <div className="mt-4 w-full bg-zinc-800 rounded-full h-2">
              <div 
                className={`h-full rounded-full ${audit.techDebtScore > 70 ? 'bg-red-500' : audit.techDebtScore > 30 ? 'bg-orange-500' : 'bg-emerald-500'}`} 
                style={{ width: `${audit.techDebtScore}%` }}
              />
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">Severity</h4>
            <div className="h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="none" />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab('refactored')}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 flex items-center justify-center space-x-3 transition-all"
          >
            <span>Apply Refactor</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const HistoryView: React.FC<{ history: AuditResult[] }> = ({ history }) => (
  <div className="space-y-6">
    {history.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-24 text-zinc-600 bg-zinc-900/30 rounded-3xl border-2 border-dashed border-zinc-800">
        <History size={64} className="mb-6 opacity-20" />
        <h3 className="text-xl font-bold text-white mb-2">No History Record</h3>
        <p className="max-w-xs text-center">Refactorings will appear here after you run your first automated audit.</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {history.map((h, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-all cursor-pointer group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 -translate-y-1/2 translate-x-1/2 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all" />
            <div className="flex items-center justify-between mb-4">
              <div className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{h.language}</div>
              <span className="text-[10px] text-zinc-600">{new Date().toLocaleTimeString()}</span>
            </div>
            <h4 className="text-white font-bold mb-1 truncate">{h.fileName}</h4>
            <div className="flex items-center space-x-4 mb-6">
              <div className="text-xs text-zinc-500">
                <span className="text-indigo-400 font-bold">{h.issues.length}</span> Issues
              </div>
              <div className="text-xs text-zinc-500">
                <span className="text-indigo-400 font-bold">{h.techDebtScore}%</span> Debt
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">View Details</span>
              <ChevronRight size={16} className="text-zinc-600 group-hover:text-white transition-colors" />
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default App;
