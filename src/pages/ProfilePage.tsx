import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Shield, LogOut, ChevronRight, FileText, AlertCircle, CheckCircle, Clock, ShieldCheck, Activity, History, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, logout, db, collection, getDocs, query, where, orderBy, limit, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, Complaint } from '../types';
import { ComplaintCard } from '../components/ComplaintCard';
import { ScrollReveal } from '../components/ScrollReveal';

export const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      if (!auth.currentUser) {
        navigate('/login');
        return;
      }

      setUser({
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || '',
        role: 'user',
        displayName: auth.currentUser.displayName || '',
        photoURL: auth.currentUser.photoURL || ''
      });

      try {
        const q = query(
          collection(db, 'complaints'),
          where('user_id', '==', auth.currentUser.uid),
          orderBy('created_at', 'desc'),
          limit(5)
        );
        const snapshot = await getDocs(q);
        setRecentComplaints(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint)));
      } catch (err: any) {
        handleFirestoreError(err, OperationType.GET, 'complaints');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (isLoading || !user) {
    return (
      <div className="pt-32 flex flex-col items-center justify-center min-h-screen">
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-primary font-black tracking-widest uppercase animate-pulse">Decrypting Profile...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      

      <div className="pt-16 pb-24 px-6 max-w-6xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Profile Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <ScrollReveal direction="left">
              <div className="glass-card p-10 text-center relative overflow-hidden neon-glow-blue group">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-accent"></div>
                <div className="relative inline-block mb-8">
                  <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-primary mx-auto neon-glow-blue rotate-3 group-hover:rotate-0 transition-transform duration-500">
                    <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=00D1FF&color=fff`} alt="Profile" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary rounded-xl flex items-center justify-center border-4 border-background text-background">
                    <ShieldCheck size={20} />
                  </div>
                </div>
                <h2 className="text-3xl font-black mb-2 tracking-tight">{user.displayName || 'Agent'}</h2>
                <p className="text-slate-500 text-sm mb-8 font-mono">{user.email}</p>
                
                <div className="flex items-center justify-center gap-2 px-6 py-3 bg-primary/10 rounded-2xl border border-primary/20 text-xs font-black uppercase tracking-[0.2em] text-primary mb-10">
                  <Shield size={16} /> {user.role} ACCESS LEVEL
                </div>

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 text-red-400 hover:text-red-300 transition-colors py-4 border-t border-white/5 mt-6 font-bold uppercase tracking-widest text-xs group"
                >
                  <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> TERMINATE SESSION
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="left" delay={0.1}>
              <div className="glass-card p-8 space-y-4">
                <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center gap-2">
                  <Settings size={14} /> SYSTEM CONFIG
                </h3>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/10">
                  <span className="text-sm font-bold text-slate-300 group-hover:text-white">IDENTITY ENCRYPTION</span>
                  <ChevronRight size={18} className="text-slate-600 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/10">
                  <span className="text-sm font-bold text-slate-300 group-hover:text-white">SIGNAL PREFERENCES</span>
                  <ChevronRight size={18} className="text-slate-600 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/10">
                  <span className="text-sm font-bold text-slate-300 group-hover:text-white">SECURITY PROTOCOLS</span>
                  <ChevronRight size={18} className="text-slate-600 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </ScrollReveal>
          </div>

          {/* Profile Content */}
          <div className="lg:col-span-8 space-y-10">
            <ScrollReveal direction="up">
              <div className="glass-card p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -z-10"></div>
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-3xl font-black flex items-center gap-4 tracking-tight">
                    <Activity className="text-primary" size={28} /> RECENT INTELLIGENCE
                    <div className="h-1 w-12 bg-primary rounded-full hidden sm:block"></div>
                  </h2>
                  <Link to="/dashboard" className="text-primary text-xs font-black uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2 group">
                    GLOBAL FEED <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

                {recentComplaints.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl group hover:border-primary/20 transition-colors">
                    <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/10 group-hover:scale-110 transition-transform">
                      <FileText size={40} className="text-slate-700" />
                    </div>
                    <h3 className="text-xl font-black text-slate-400 mb-3 uppercase tracking-tight">NO DATA LOGS FOUND</h3>
                    <p className="text-sm text-slate-500 mb-10 max-w-xs mx-auto">Your submitted threat intelligence reports will be logged here for tracking.</p>
                    <Link to="/report" className="btn-primary mx-auto w-fit">
                      SUBMIT FIRST REPORT
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {recentComplaints.map((complaint, i) => (
                      <motion.div
                        key={complaint.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <ComplaintCard complaint={complaint} />
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={0.2}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="glass-card p-8 border-blue-400/20 group hover:neon-glow-blue transition-all">
                  <div className="w-12 h-12 bg-blue-400/10 rounded-xl flex items-center justify-center mb-6 border border-blue-400/20 group-hover:scale-110 transition-transform">
                    <Clock size={24} className="text-blue-400" />
                  </div>
                  <h4 className="text-4xl font-black mb-2 text-white">
                    {recentComplaints.filter(c => c.status === 'Processing').length}
                  </h4>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Processing</p>
                </div>
                <div className="glass-card p-8 border-yellow-400/20 group hover:neon-glow-purple transition-all">
                  <div className="w-12 h-12 bg-yellow-400/10 rounded-xl flex items-center justify-center mb-6 border border-yellow-400/20 group-hover:scale-110 transition-transform">
                    <AlertCircle size={24} className="text-yellow-400" />
                  </div>
                  <h4 className="text-4xl font-black mb-2 text-white">
                    {recentComplaints.filter(c => c.status === 'Under Review').length}
                  </h4>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Under Review</p>
                </div>
                <div className="glass-card p-8 border-green-400/20 group hover:neon-glow-blue transition-all">
                  <div className="w-12 h-12 bg-green-400/10 rounded-xl flex items-center justify-center mb-6 border border-green-400/20 group-hover:scale-110 transition-transform">
                    <CheckCircle size={24} className="text-green-400" />
                  </div>
                  <h4 className="text-4xl font-black mb-2 text-white">
                    {recentComplaints.filter(c => c.status === 'Approved').length}
                  </h4>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Verified</p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  );
};
