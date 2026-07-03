import React from 'react';
import { Clock, AlertCircle, CheckCircle, XCircle, FileText, User, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { Complaint, ComplaintStatus } from '../types';

interface ComplaintCardProps {
  complaint: Complaint;
  showSeller?: boolean;
  sellerName?: string;
}

export const StatusBadge: React.FC<{ status: ComplaintStatus }> = ({ status }) => {
  switch (status) {
    case 'Processing': return <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-blue-400/30 bg-blue-400/10 text-blue-400 flex items-center gap-1.5 shadow-[0_0_10px_rgba(96,165,250,0.1)]"><Clock size={12} /> Processing</span>;
    case 'Under Review': return <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-yellow-400/30 bg-yellow-400/10 text-yellow-400 flex items-center gap-1.5 shadow-[0_0_10px_rgba(250,204,21,0.1)]"><AlertCircle size={12} /> Under Review</span>;
    case 'Approved': return <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-red-400/30 bg-red-400/10 text-red-400 flex items-center gap-1.5 shadow-[0_0_10px_rgba(248,113,113,0.1)]"><Shield size={12} /> Confirmed Scam</span>;
    case 'Rejected': return <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-gray-400/30 bg-gray-400/10 text-gray-400 flex items-center gap-1.5"><XCircle size={12} /> Rejected</span>;
    default: return null;
  }
};

export const ComplaintCard: React.FC<ComplaintCardProps> = ({ complaint, showSeller, sellerName }) => {
  const date = complaint.created_at?.toDate ? complaint.created_at.toDate() : new Date();

  return (
    <div className="glass-card p-8 border border-white/5 hover:neon-glow-blue transition-all group relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-white/5 group-hover:bg-primary/40 transition-colors"></div>
      
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-primary/30 transition-all shadow-2xl">
            <FileText size={24} className="text-slate-500 group-hover:text-primary transition-colors" />
          </div>
          <div>
            <h4 className="font-black text-lg tracking-tight uppercase group-hover:text-primary transition-colors">
              {showSeller ? (sellerName || 'Unknown Entity') : (complaint.category || 'Threat Report')}
            </h4>
            <p className="text-[10px] font-black tracking-widest text-slate-600 flex items-center gap-1.5 uppercase">
              <Clock size={10} /> {format(date, 'MMM dd, yyyy HH:mm')}
            </p>
          </div>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      <div className="relative mb-6">
        <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 font-medium">
          {complaint.description}
        </p>
        <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-t from-[#0B0F1A] to-transparent"></div>
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <User size={12} className="text-primary" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Verified Reporter</span>
        </div>
        {(complaint.proof_urls?.length ? complaint.proof_urls[0] : complaint.proof_url) && (
          <a 
            href={complaint.proof_urls?.length ? complaint.proof_urls[0] : complaint.proof_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-white transition-colors flex items-center gap-2 group/link"
          >
            {complaint.proof_urls?.length && complaint.proof_urls.length > 1 ? `EVIDENCE LOGS (${complaint.proof_urls.length})` : 'EVIDENCE LOG'} <Shield size={12} className="group-hover/link:rotate-12 transition-transform" />
          </a>
        )}
      </div>
    </div>
  );
};
