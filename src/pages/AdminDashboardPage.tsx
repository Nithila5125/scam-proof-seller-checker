import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, ShieldAlert, CheckCircle, XCircle, Clock, Filter, AlertCircle, Loader2, Search, FileText, ChevronRight, BarChart3, PieChart, Users, Shield } from 'lucide-react';
import { db, auth, collection, getDocs, query, where, orderBy, doc, getDoc, updateDoc, handleFirestoreError, OperationType, onSnapshot } from '../firebase';
import { Complaint, Seller, ComplaintStatus } from '../types';
import { StatusBadge } from '../components/ComplaintCard';
import { format } from 'date-fns';
import { ScrollReveal } from '../components/ScrollReveal';

export const AdminDashboardPage: React.FC = () => {
  const [complaints, setComplaints] = useState<(Complaint & { sellerName?: string })[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');
  const [selectedComplaint, setSelectedComplaint] = useState<(Complaint & { sellerName?: string }) | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const navigate = useNavigate();

  const filters = ['All', 'Processing', 'Under Review', 'Approved', 'Rejected'];

  useEffect(() => {
    if (!auth.currentUser) return;

    const checkAdmin = async () => {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
      const profile = userDoc.data();
      const isAdmin = (userDoc.exists() && profile?.role === 'admin') || auth.currentUser?.email === 'dexter65t@gmail.com';
      
      if (!isAdmin) {
        navigate('/dashboard');
      }
    };

    checkAdmin();

    setIsLoading(true);
    
    // Real-time complaints
    const unsubscribeComplaints = onSnapshot(collection(db, 'complaints'), (snapshot) => {
      const complaintsRaw = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Complaint));
      
      // We still need sellers to map names, but we can do it reactively
      const unsubscribeSellers = onSnapshot(collection(db, 'sellers'), (sellersSnapshot) => {
        const sellersData = sellersSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Seller));
        const sellersMap = new Map(sellersData.map(s => [s.id, s.name]));

        const complaintsData = complaintsRaw.map(c => ({
          ...c,
          sellerName: sellersMap.get(c.seller_id) || 'Unknown Seller'
        })).sort((a, b) => {
          const dateA = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
          const dateB = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
          return dateB - dateA;
        });

        setComplaints(complaintsData);
        setSellers(sellersData);
        setIsLoading(false);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'admin/sellers');
      });

      return () => unsubscribeSellers();
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'admin/complaints');
    });

    return () => unsubscribeComplaints();
  }, [navigate]);

  const handleUpdateStatus = async (complaintId: string, sellerId: string, newStatus: ComplaintStatus) => {
    setIsUpdating(true);
    try {
      // 1. Update complaint status
      await updateDoc(doc(db, 'complaints', complaintId), { status: newStatus });
      
      // 2. Update seller trust score (simple logic)
      if (newStatus === 'Approved') {
        const sellerDoc = await getDoc(doc(db, 'sellers', sellerId));
        if (sellerDoc.exists()) {
          const currentScore = sellerDoc.data().trust_score;
          const newScore = Math.max(0, currentScore - 15);
          const riskLevel = newScore > 70 ? 'Safe' : newScore > 40 ? 'Warning' : 'High Risk';
          await updateDoc(doc(db, 'sellers', sellerId), { 
            trust_score: newScore,
            risk_level: riskLevel
          });
        }
      }

      setSelectedComplaint(null);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaintId}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  const stats = {
    total: complaints.length,
    approved: complaints.filter(c => c.status === 'Approved').length,
    processing: complaints.filter(c => c.status === 'Processing').length,
    sellers: sellers.length
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-background relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-20 h-20 mb-8">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
              <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin"></div>
              <Shield className="absolute inset-0 m-auto text-primary" size={32} />
            </div>
          <h2 className="text-2xl font-display font-bold text-primary">Initializing Admin Console...</h2>
          <p className="text-slate-400 mt-2">Securing administrative access</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="pt-4 pb-12 px-6 max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-4 tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-400 font-medium">Manage scam reports, verify evidence, and update seller trust scores.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="glass-card px-6 py-3 flex items-center gap-3 border-primary/20">
              <Shield className="text-primary" size={20} />
              <span className="text-sm font-bold uppercase tracking-widest text-primary">Admin Mode</span>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="glass-card p-6 border-primary/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-primary" />
              </div>
              <span className="text-xs text-primary font-bold">+12%</span>
            </div>
            <h4 className="text-3xl font-black mb-1">{stats.total}</h4>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total Reports</p>
          </div>
          <div className="glass-card p-6 border-red-400/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-400/10 rounded-lg flex items-center justify-center">
                <ShieldAlert size={20} className="text-red-400" />
              </div>
              <span className="text-xs text-red-400 font-bold">+5%</span>
            </div>
            <h4 className="text-3xl font-black mb-1">{stats.approved}</h4>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Confirmed Scams</p>
          </div>
          <div className="glass-card p-6 border-blue-400/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-blue-400/10 rounded-lg flex items-center justify-center">
                <Clock size={20} className="text-blue-400" />
              </div>
              <span className="text-xs text-blue-400 font-bold">-2%</span>
            </div>
            <h4 className="text-3xl font-black mb-1">{stats.processing}</h4>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Pending Review</p>
          </div>
          <div className="glass-card p-6 border-secondary/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Users size={20} className="text-secondary" />
              </div>
              <span className="text-xs text-secondary font-bold">+8%</span>
            </div>
            <h4 className="text-3xl font-black mb-1">{stats.sellers}</h4>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Tracked Sellers</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Complaints List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Recent Complaints</h2>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                {filters.map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all whitespace-nowrap ${
                      filter === f 
                        ? 'bg-white/10 border-white/30 text-white' 
                        : 'bg-transparent border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredComplaints.length === 0 ? (
                <div className="glass-card p-12 text-center border-white/5">
                  <CheckCircle size={40} className="text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold mb-2">Queue Empty</h3>
                  <p className="text-slate-400 text-sm">No complaints match the current filter.</p>
                </div>
              ) : (
                <div className="glass-card overflow-hidden border-white/5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-white/5 border-b border-white/10">
                          <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Seller</th>
                          <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Date</th>
                          <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredComplaints.map((complaint, index) => (
                          <tr 
                            key={complaint.id}
                            onClick={() => setSelectedComplaint(complaint)}
                            className={`cursor-pointer transition-colors hover:bg-white/5 ${selectedComplaint?.id === complaint.id ? 'bg-primary/5' : ''}`}
                          >
                            <td className="px-6 py-4">
                              <div className="font-bold text-sm">{complaint.sellerName}</div>
                              <div className="text-[10px] text-slate-500 uppercase tracking-tighter">{complaint.platform_type}</div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-400">
                              {format(complaint.created_at?.toDate ? complaint.created_at.toDate() : new Date(), 'MMM dd, HH:mm')}
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={complaint.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Panel */}
          <div className="lg:col-span-1">
            {selectedComplaint ? (
              <div
                key={selectedComplaint.id}
                className="glass-card p-8 sticky top-24 border-primary/20"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold">Review Report</h3>
                  <button onClick={() => setSelectedComplaint(null)} className="text-slate-500 hover:text-white transition-colors">
                    <XCircle size={24} />
                  </button>
                </div>

                <div className="space-y-6 mb-8">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Seller</p>
                    <p className="text-xl font-bold text-primary tracking-tight">{selectedComplaint.sellerName}</p>
                    <p className="text-xs text-slate-400 font-medium">{selectedComplaint.platform_type}: {selectedComplaint.seller_id}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Category</p>
                    <p className="text-sm text-white font-medium">{selectedComplaint.category || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Description</p>
                    <p className="text-sm text-slate-300 leading-relaxed max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                      {selectedComplaint.description}
                    </p>
                  </div>
                  {(selectedComplaint.proof_urls?.length > 0 || selectedComplaint.proof_url) && (
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Evidence</p>
                      <div className="flex flex-col gap-2">
                        {(selectedComplaint.proof_urls || [selectedComplaint.proof_url]).filter(Boolean).map((url, index) => (
                          <a 
                            key={index}
                            href={url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-4 bg-white/5 rounded-xl border border-white/10 text-xs text-primary font-bold hover:bg-white/10 transition-all group"
                          >
                            <FileText size={18} /> View Proof File {index + 1} <ChevronRight size={16} className="ml-auto group-hover:translate-x-1 transition-transform" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Take Action</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleUpdateStatus(selectedComplaint.id, selectedComplaint.seller_id, 'Under Review')}
                      disabled={isUpdating}
                      className="bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 py-3 rounded-xl text-xs font-bold hover:bg-yellow-400/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUpdating ? <Loader2 className="animate-spin" size={14} /> : <Clock size={14} />}
                      Under Review
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(selectedComplaint.id, selectedComplaint.seller_id, 'Rejected')}
                      disabled={isUpdating}
                      className="bg-slate-400/10 border border-slate-400/30 text-slate-400 py-3 rounded-xl text-xs font-bold hover:bg-slate-400/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUpdating ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={14} />}
                      Reject
                    </button>
                  </div>
                  <button 
                    onClick={() => handleUpdateStatus(selectedComplaint.id, selectedComplaint.seller_id, 'Approved')}
                    disabled={isUpdating}
                    className="w-full bg-red-500 text-white py-4 rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isUpdating ? <Loader2 className="animate-spin" size={18} /> : <ShieldAlert size={18} />}
                    Confirm Scam (Approve)
                  </button>
                  <p className="text-[10px] text-slate-500 text-center mt-4 font-medium">
                    Approving will automatically lower the seller's trust score by 15 points.
                  </p>
                </div>
              </div>
            ) : (
              <div className="glass-card p-12 text-center border-white/5 sticky top-24">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                  <AlertCircle size={40} className="text-slate-700" />
                </div>
                <h3 className="text-xl font-bold mb-2">Select a Report</h3>
                <p className="text-sm text-slate-500 font-medium">Click on a complaint from the list to review details and take action.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

