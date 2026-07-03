import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertTriangle, CheckCircle, ExternalLink, Instagram, Facebook, MessageSquare, Send, Globe, Star, BadgeCheck } from 'lucide-react';
import { Seller, PlatformType } from '../types';

interface SellerCardProps {
  seller: Seller;
}

export const StarRating: React.FC<{ rating: number; count?: number; size?: number }> = ({ rating, count, size = 14 }) => {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            size={size}
            className={`${
              s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'
            }`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-[10px] text-gray-500">({count})</span>
      )}
    </div>
  );
};

export const PlatformIcon: React.FC<{ type: PlatformType; size?: number }> = ({ type, size = 20 }) => {
  switch (type) {
    case 'Instagram': return <Instagram size={size} className="text-pink-500" />;
    case 'Facebook': return <Facebook size={size} className="text-blue-600" />;
    case 'WhatsApp': return <MessageSquare size={size} className="text-green-500" />;
    case 'Telegram': return <Send size={size} className="text-sky-500" />;
    default: return <Globe size={size} className="text-gray-400" />;
  }
};

export const SellerCard: React.FC<SellerCardProps> = ({ seller }) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Safe': return 'text-green-400 border-green-400/30 bg-green-400/10';
      case 'Warning': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case 'High Risk': return 'text-red-400 border-red-400/30 bg-red-400/10';
      default: return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'Safe': return <CheckCircle size={14} />;
      case 'Warning': return <AlertTriangle size={14} />;
      case 'High Risk': return <Shield size={14} />;
      default: return null;
    }
  };

  return (
    <Link to={`/seller/${seller.id}`} className="glass-card p-8 transition-all group block relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/10 group-hover:bg-primary transition-colors duration-500"></div>
      
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:border-primary/50 transition-all duration-500 overflow-hidden relative shadow-2xl group-hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <PlatformIcon type={seller.platform_type} size={32} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-black text-xl group-hover:text-primary transition-colors truncate max-w-[180px] tracking-tight uppercase">{seller.name}</h3>
              {seller.isVerified && (
                <BadgeCheck size={20} className="text-primary fill-primary/20" />
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase flex items-center gap-1.5">
                <Globe size={10} /> {seller.platform_id}
              </p>
              {seller.average_rating !== undefined && (
                <StarRating rating={seller.average_rating} count={seller.rating_count} size={12} />
              )}
            </div>
          </div>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border flex items-center gap-2 transition-all duration-500 ${getRiskColor(seller.risk_level)}`}>
          {getRiskIcon(seller.risk_level)}
          {seller.risk_level}
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-500">Threat Index</span>
          <span className={`font-black ${seller.trust_score > 70 ? 'text-green-400' : seller.trust_score > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
            {seller.trust_score}% SECURE
          </span>
        </div>
        <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/10 p-[1px]">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out relative ${
              seller.trust_score > 70 ? 'bg-green-400' : 
              seller.trust_score > 40 ? 'bg-yellow-400' : 
              'bg-red-400'
            }`}
            style={{ width: `${seller.trust_score}%` }}
          >
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
        <div className="flex gap-2">
          {seller.items_sold?.slice(0, 2).map((item, idx) => (
            <span key={idx} className="text-[9px] font-bold text-slate-500 bg-white/5 px-2 py-1 rounded-md border border-white/5 uppercase tracking-tighter">
              {item}
            </span>
          ))}
        </div>
        <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary group-hover:translate-x-1 transition-transform">
          ANALYZE <ExternalLink size={12} />
        </span>
      </div>
    </Link>
  );
};
