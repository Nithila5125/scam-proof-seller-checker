import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, AlertCircle, Loader2, Instagram, Facebook, MessageSquare, Send, Globe, ChevronRight, BarChart3, ShieldCheck, Activity, Zap, ShieldAlert, History } from 'lucide-react';
import { db, collection, getDocs, query, where, limit, handleFirestoreError, OperationType, onSnapshot, orderBy } from '../firebase';
import { Seller, PlatformType, RiskLevel, Complaint } from '../types';
import { SellerCard } from '../components/SellerCard';
import { AnalyticsGraph } from '../components/AnalyticsGraph';
import { ScrollReveal } from '../components/ScrollReveal';

export const DashboardPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'All'>('All');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<RiskLevel | 'All'>('All');
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Real-time data
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalReports: 0, verifiedSellers: 0, highRiskSellers: 0 });
  const [platformStats, setPlatformStats] = useState<any[]>([]);

  const platforms: (PlatformType | 'All')[] = ['All', 'Instagram', 'Facebook', 'WhatsApp', 'Telegram', 'Other'];
  const riskLevels: (RiskLevel | 'All')[] = ['All', 'Safe', 'Warning', 'High Risk'];

  // Listen for real-time activity
  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('created_at', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const activity = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          user: `User_${doc.id.slice(0, 4)}`,
          action: `Reported ${data.platform_type} profile`,
          time: 'Just now',
          color: 'text-accent'
        };
      });
      setRecentActivity(activity.length > 0 ? activity : [
        { user: "User_842", action: "Reported @scam_seller", time: "2m ago", color: "text-accent" },
        { user: "Admin_Elite", action: "Verified @trusted_shop", time: "15m ago", color: "text-primary" },
        { user: "User_119", action: "Flagged WhatsApp +1...", time: "45m ago", color: "text-secondary" },
      ]);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'complaints');
    });

    return () => unsubscribe();
  }, []);

  // Fetch global stats and platform distribution
  useEffect(() => {
    const unsubscribeSellers = onSnapshot(collection(db, 'sellers'), (snapshot) => {
      const allSellers = snapshot.docs.map(doc => doc.data() as Seller);
      
      const unsubscribeComplaints = onSnapshot(collection(db, 'complaints'), (complaintsSnapshot) => {
        const verified = allSellers.filter(s => s.isVerified).length;
        const highRisk = allSellers.filter(s => s.risk_level === 'High Risk').length;
        
        setStats({
          totalReports: complaintsSnapshot.size,
          verifiedSellers: verified,
          highRiskSellers: highRisk
        });

        // Platform distribution for graph
        const distribution = platforms.filter(p => p !== 'All').map(p => {
          const count = allSellers.filter(s => s.platform_type === p).length;
          const risk = allSellers.filter(s => s.platform_type === p && s.risk_level === 'High Risk').length;
          return {
            name: p,
            reports: count * 10 + Math.floor(Math.random() * 50), // Mocking reports based on seller count
            risk: count > 0 ? Math.round((risk / count) * 100) : 0
          };
        });
        setPlatformStats(distribution);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'complaints');
      });

      return () => unsubscribeComplaints();
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'sellers');
    });

    return () => unsubscribeSellers();
  }, []);

  const fetchSellers = async (search: string = '', platform: string = 'All', risk: string = 'All') => {
    setIsSearching(true);
    setError(null);
    
    // Artificial delay for "Scanning" feel
    if (search) await new Promise(r => setTimeout(r, 1500));

    try {
      let q = query(collection(db, 'sellers'), limit(50));
      
      if (platform !== 'All' && risk !== 'All') {
        q = query(collection(db, 'sellers'), where('platform_type', '==', platform), where('risk_level', '==', risk), limit(50));
      } else if (platform !== 'All') {
        q = query(collection(db, 'sellers'), where('platform_type', '==', platform), limit(50));
      } else if (risk !== 'All') {
        q = query(collection(db, 'sellers'), where('risk_level', '==', risk), limit(50));
      }

      // Use onSnapshot for the main results too, but only for the current query
      const unsubscribe = onSnapshot(q, (snapshot) => {
        let results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Seller));

        if (search) {
          const lowerSearch = search.toLowerCase();
          results = results.filter(s => 
            s.name.toLowerCase().includes(lowerSearch) || 
            s.platform_id.toLowerCase().includes(lowerSearch)
          );
        }

        setSellers(results);
        setIsLoading(false);
        setIsSearching(false);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'sellers');
        setError("Failed to load sellers. Please try again.");
        setIsLoading(false);
        setIsSearching(false);
      });

      return unsubscribe;
    } catch (err: any) {
      handleFirestoreError(err, OperationType.GET, 'sellers');
      setError("Failed to load sellers. Please try again.");
      setIsLoading(false);
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const unsubscribe = fetchSellers();
    return () => {
      if (typeof unsubscribe === 'function') {
        (unsubscribe as any)();
      }
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSellers(searchQuery, selectedPlatform, selectedRiskLevel);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pt-4 pb-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
              <ShieldCheck className="text-primary w-7 h-7" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">THREAT INTELLIGENCE</h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl">Search our global database of sellers to check their trust score and risk level with real-time AI analysis.</p>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2">
            <AnalyticsGraph data={platformStats.length > 0 ? platformStats : undefined} />
          </div>
          <div className="glass-card p-6 h-full flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Activity className="text-primary" size={20} /> Live Activity
                </h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Live</span>
                </div>
              </div>
              <div className="space-y-4">
                {recentActivity.map((item, i) => (
                  <div 
                    key={item.id || i} 
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{item.user}</p>
                      <p className={`text-xs ${item.color}`}>{item.action}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-[10px] text-slate-500 mb-1 uppercase font-bold tracking-widest">Reports</p>
                <p className="text-xl font-black text-white">{stats.totalReports}</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-center">
                <p className="text-[10px] text-primary/70 mb-1 uppercase font-bold tracking-widest">Verified</p>
                <p className="text-xl font-black text-primary">{stats.verifiedSellers}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          {isSearching && (
            <div 
              className="absolute inset-0 z-20 glass-card flex flex-col items-center justify-center bg-background/80 border-primary/30"
            >
              <div className="relative w-24 h-24 mb-6">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-4 bg-primary/10 rounded-full flex items-center justify-center">
                  <ShieldCheck className="text-primary" size={32} />
                </div>
              </div>
              <h3 className="text-xl font-black text-primary tracking-widest">SCANNING NETWORK...</h3>
              <p className="text-slate-500 text-sm mt-2">Analyzing threat vectors and cross-referencing database</p>
            </div>
          )}

          <form onSubmit={handleSearch} className="glass-card p-6 mb-16 flex flex-col lg:flex-row gap-6 relative overflow-hidden">
            <div className="flex-1 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={22} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or platform ID (e.g. @username)"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:border-primary transition-all text-lg font-medium placeholder:text-slate-600"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="relative min-w-[200px] flex-1 lg:flex-none">
                <Filter className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-10 focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-bold text-slate-300"
                >
                  {platforms.map(p => (
                    <option key={p} value={p} className="bg-slate-900">{p} Platform</option>
                  ))}
                </select>
              </div>
              <div className="relative min-w-[200px] flex-1 lg:flex-none">
                <AlertCircle className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <select
                  value={selectedRiskLevel}
                  onChange={(e) => setSelectedRiskLevel(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-10 focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-bold text-slate-300"
                >
                  {riskLevels.map(r => (
                    <option key={r} value={r} className="bg-slate-900">{r} Risk</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="btn-primary min-w-[180px] flex-1 lg:flex-none text-lg"
              >
                {isSearching ? <Loader2 className="animate-spin" /> : <ShieldCheck size={22} />}
                Scan Profile
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="text-3xl font-black flex items-center gap-3">
              {isSearching ? 'SCANNED RESULTS' : `DATABASE RESULTS (${sellers.length})`}
              <div className="h-1 w-12 bg-primary rounded-full"></div>
            </h2>
            <div className="flex items-center gap-6 text-xs font-bold uppercase tracking-widest text-slate-500">
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-green-500"></div> Safe</span>
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div> Warning</span>
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-red-500"></div> High Risk</span>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="glass-card p-8 h-[240px] bg-white/5 border border-white/10 rounded-3xl"></div>
              ))}
            </div>
          ) : error ? (
            <div className="glass-card p-16 text-center border-red-500/30">
              <AlertCircle size={64} className="text-red-400 mx-auto mb-6" />
              <h3 className="text-2xl font-black mb-3">SYSTEM ERROR</h3>
              <p className="text-slate-400 mb-8 text-lg">{error}</p>
              <button onClick={() => fetchSellers()} className="btn-secondary mx-auto">Try Again</button>
            </div>
          ) : sellers.length === 0 ? (
            <div className="glass-card p-24 text-center border-white/5">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10">
                <Search size={48} className="text-slate-700" />
              </div>
              <h3 className="text-3xl font-black mb-4">NO THREATS DETECTED</h3>
              <p className="text-slate-400 mb-10 max-w-md mx-auto text-lg leading-relaxed">
                We couldn't find any profiles matching your search criteria in our current threat database.
              </p>
              <button onClick={() => setSearchQuery('')} className="btn-secondary mx-auto">
                Clear Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sellers.map((seller, i) => (
                <SellerCard key={seller.id} seller={seller} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Link to="/report" className="glass-card p-8 bg-primary/5 border-primary/20 flex flex-col gap-6 group cursor-pointer transition-all duration-500 rounded-3xl h-full">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-background group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-2xl">
              <ShieldAlert size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black mb-2 group-hover:text-primary transition-colors">REPORT SCAM</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Help protect the network by reporting suspicious sellers and fraudulent activities.</p>
            </div>
          </Link>
          <Link to="/profile" className="glass-card p-8 bg-secondary/5 border-secondary/20 flex flex-col gap-6 group cursor-pointer transition-all duration-500 rounded-3xl h-full">
            <div className="w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center text-white group-hover:scale-110 group-hover:-rotate-12 transition-all duration-500 shadow-2xl">
              <History size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black mb-2 group-hover:text-secondary transition-colors">MY REPORTS</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Track and manage your submitted threat intelligence and verification requests.</p>
            </div>
          </Link>
          <div className="glass-card p-8 bg-accent/5 border-accent/20 flex flex-col gap-6 group cursor-pointer transition-all duration-500 rounded-3xl h-full">
            <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center text-white group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-2xl">
              <Zap size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black mb-2 group-hover:text-accent transition-colors">AI ANALYSIS</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Get deep insights and risk predictions for any profile using our neural engine.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
