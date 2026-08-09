import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, ChevronRight, GraduationCap, Users2, Layers, X } from 'lucide-react';
import { globalSearch } from '../services/api';
import { mockAdmin, mockNotifications } from '../data/mockData';

export default function AdminTopBar({ title, subtitle }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const unread = mockNotifications.filter(n => n.isUnread).length;

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults(null); return; }
    const t = setTimeout(async () => {
      const r = await globalSearch(query);
      if (r.success) setResults(r.data);
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setQuery('');
        setResults(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const hasResults = results && (results.students?.length || results.faculty?.length || results.classes?.length);

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 sticky top-0 z-10">
      {/* Left: page title */}
      <div className="min-w-0 flex-1 mr-4">
        <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none m-0 truncate">{title || 'Administration'}</h1>
        {subtitle && <p className="text-[11px] text-slate-400 font-medium mt-0.5">{subtitle}</p>}
      </div>

      {/* Right: search + notifications + profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Search */}
        <div ref={searchRef} className="relative">
          <div className="flex items-center gap-2">
            {searchOpen ? (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search students, faculty, classes..."
                  className="w-72 pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Open search"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Dropdown */}
          {searchOpen && hasResults && (
            <div className="absolute right-0 top-full mt-1 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-50 py-2 overflow-hidden">
              {results.students?.length > 0 && (
                <ResultGroup label="Students" icon={GraduationCap} items={results.students} getLabel={s => s.name} getSub={s => s.enrollment} onClick={s => { navigate('/students'); setSearchOpen(false); setQuery(''); }} />
              )}
              {results.faculty?.length > 0 && (
                <ResultGroup label="Faculty" icon={Users2} items={results.faculty} getLabel={f => f.name} getSub={f => f.empId} onClick={() => { navigate('/faculty'); setSearchOpen(false); setQuery(''); }} />
              )}
              {results.classes?.length > 0 && (
                <ResultGroup label="Classes" icon={Layers} items={results.classes} getLabel={c => c.batch} getSub={c => c.course} onClick={() => { navigate('/classes'); setSearchOpen(false); setQuery(''); }} />
              )}
            </div>
          )}
          {searchOpen && query.length >= 2 && !hasResults && results && (
            <div className="absolute right-0 top-full mt-1 w-72 bg-white rounded-xl border border-slate-200 shadow-xl z-50 p-4 text-center text-xs text-slate-400">
              No results for "{query}"
            </div>
          )}
        </div>

        {/* Notifications */}
        <Link
          to="/notifications"
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
              {unread}
            </span>
          )}
        </Link>

        {/* Profile */}
        <Link
          to="/profile"
          className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all"
        >
          <div className="w-7 h-7 rounded-lg overflow-hidden ring-1 ring-indigo-500/20 shrink-0">
            <img src={mockAdmin.avatar} alt={mockAdmin.name} className="w-full h-full object-cover" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-none">{mockAdmin.name.split(' ')[0]} {mockAdmin.name.split(' ')[1]}</p>
            <p className="text-[10px] text-slate-400 leading-none mt-0.5">{mockAdmin.role}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}

function ResultGroup({ label, icon: Icon, items, getLabel, getSub, onClick }) {
  return (
    <div className="mb-1">
      <div className="px-3 py-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <Icon className="w-3 h-3" />
        <span>{label}</span>
      </div>
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onClick(item)}
          className="w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer transition-colors"
        >
          <div>
            <p className="font-semibold text-slate-900">{getLabel(item)}</p>
            <p className="text-slate-400 font-mono">{getSub(item)}</p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        </button>
      ))}
    </div>
  );
}
