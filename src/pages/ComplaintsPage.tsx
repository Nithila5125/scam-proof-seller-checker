import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Clock, Filter, AlertCircle, Loader2, ArrowLeft, Search, FileText, ChevronRight, ShieldCheck, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, collection, getDocs, query, where, orderBy, doc, getDoc, handleFirestoreError, OperationType } from '../firebase';
import { Complaint, Seller } from '../types';
import { ComplaintCard } from '../components/ComplaintCard';
import { ScrollReveal } from '../components/ScrollReveal';

export const ComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<(Complaint & { sellerName?: string })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');
  const [view, setView] = useState<'My' | 'Global'>('My');
  const navigate = useNavigate();

  const filters = ['All', 'Processing', 'Under Review', 'Approved', 'Rejected'];

  const fetchComplaints = async () => {
    if (!auth.currentUser) return;
    setIsLoading(true);
    try {
      let q = query(collection(db, 'complaints'), orderBy('created_at', 'desc'));
      
      if (view === 'My') {
        q = query(collection(db, 'complaints'), where('user_id', '==', auth.currentUser.uid), orderBy('created_at', 'desc'));
      }

      const snapshot = await getDocs(q);
      const complaintsData = await Promise.all(snapshot.docs.map(async (d) => {
        const data = d.data() as Complaint;
        const sellerDoc = await getDoc(doc(db, 'sellers', data.seller_id));
        return { 
          id: d.id, 
          ...data, 
          sellerName: sellerDoc.exists() ? sellerDoc.data().name : 'Unknown Seller' 
        };
      }));

      setComplaints(complaintsData);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.GET, 'complaints');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) {
      navigate('/login');
    } else {
      fetchComplaints();
    }
  }, [view, navigate]);

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-background relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin"></div>
            <Activity className="absolute inset-0 m-auto text-primary" size={40} />
          </div>
          <h2 className="text-2xl font-display font-bold gradient-text animate-pulse uppercase tracking-widest">Accessing Intelligence...</h2>
          <p className="text-slate-400 mt-2">Retrieving global threat logs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      <div className="pt-16 pb-24 px-6 max-w-7xl mx-auto relative z-10">
        <ScrollReveal direction="down">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center neon-glow-blue">
                  <ShieldCheck className="text-primary w-7 h-7" />
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">THREAT TRACKING</h1>
              </div>
              <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
                Monitor the status of your reported threats and analyze global scam vectors in real-time.
              </p>
            </div>
            <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
              <button 
                onClick={() => setView('My')}
                className={`px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${view === 'My' ? 'bg-primary text-background neon-glow-blue shadow-lg' : 'text-slate-500 hover:text-white'}`}
              >
                My Reports
              </button>
              <button 
                onClick={() => setView('Global')}
                className={`px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${view === 'Global' ? 'bg-primary text-background neon-glow-blue shadow-lg' : 'text-slate-500 hover:text-white'}`}
              >
                Global Feed
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Filters */}
        <ScrollReveal direction="up" delay={100}>
          <div className="flex flex-wrap gap-3 mb-12">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border transition-all ${
                  filter === f 
                    ? 'bg-white/10 border-white/30 text-white neon-glow-blue' 
                    : 'bg-transparent border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {filteredComplaints.length === 0 ? (
          <ScrollReveal delay={200}>
            <div className="glass-card p-24 text-center border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -z-10"></div>
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10">
                <FileText size={48} className="text-slate-700" />
              </div>
              <h3 className="text-3xl font-black mb-4 uppercase tracking-tight">NO DATA LOGS DETECTED</h3>
              <p className="text-slate-400 mb-10 max-w-md mx-auto text-lg leading-relaxed">
                {view === 'My' 
                  ? "Your threat intelligence database is currently empty. Start reporting suspicious activity to help secure the network."
                  : "No intelligence logs match the current filter parameters."}
              </p>
              {view === 'My' && (
                <Link to="/report" className="btn-primary mx-auto w-fit text-lg px-10">
                  Submit First Report
                </Link>
              )}
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredComplaints.map((complaint, i) => (
              <ScrollReveal key={complaint.id} delay={i * 50}>
                <ComplaintCard 
                  complaint={complaint} 
                  showSeller={true} 
                  sellerName={complaint.sellerName} 
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
