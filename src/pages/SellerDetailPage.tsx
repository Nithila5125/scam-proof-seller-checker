import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Shield, AlertTriangle, CheckCircle, ArrowLeft, MessageSquare, PlusCircle, ExternalLink, Info, Clock, User, ShieldAlert, Loader2, Sparkles, Star, BadgeCheck, Send as SendIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, doc, getDoc, collection, query, where, getDocs, orderBy, handleFirestoreError, OperationType, addDoc, serverTimestamp, updateDoc, increment, auth } from '../firebase';
import { Seller, Complaint, Rating } from '../types';
import { PlatformIcon, StarRating } from '../components/SellerCard';
import { ComplaintCard } from '../components/ComplaintCard';
import { GoogleGenAI } from "@google/genai";
import { ScrollReveal } from '../components/ScrollReveal';

export const SellerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // AI Summary state
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  // Rating state
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [ratingSuccess, setRatingSuccess] = useState(false);

  const navigate = useNavigate();

  const generateAiSummary = async (sellerData: Seller, complaintsData: Complaint[]) => {
    if (aiSummary || isGeneratingSummary) return;
    
    setIsGeneratingSummary(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-3-flash-preview";
      
      const prompt = `
        Analyze this seller profile and their complaint history to provide a concise summary (max 150 words).
        Highlight key risks, trust factors, and overall recommendation for potential buyers.
        
        Seller Name: ${sellerData.name}
        Platform: ${sellerData.platform_type} (${sellerData.platform_id})
        Trust Score: ${sellerData.trust_score}/100
        Risk Level: ${sellerData.risk_level}
        Verified: ${sellerData.isVerified ? 'Yes' : 'No'}
        Average Rating: ${sellerData.average_rating || 'N/A'} (${sellerData.rating_count || 0} ratings)
        
        Complaints Summary:
        Total Reports: ${complaintsData.length}
        Confirmed Scams: ${complaintsData.filter(c => c.status === 'Approved').length}
        Recent Complaints: ${complaintsData.slice(0, 3).map(c => `- ${c.category || 'General'}: ${c.description}`).join('\n')}
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      setAiSummary(response.text || "Unable to generate summary at this time.");
    } catch (err) {
      console.error("AI Summary generation failed:", err);
      setAiSummary("AI analysis currently unavailable.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const sellerDoc = await getDoc(doc(db, 'sellers', id));
        if (!sellerDoc.exists()) {
          setError("Seller not found");
          return;
        }
        const sellerData = { id: sellerDoc.id, ...sellerDoc.data() } as Seller;
        setSeller(sellerData);

        const complaintsQuery = query(
          collection(db, 'complaints'),
          where('seller_id', '==', id),
          orderBy('created_at', 'desc')
        );
        const complaintsSnapshot = await getDocs(complaintsQuery);
        const complaintsData = complaintsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint));
        setComplaints(complaintsData);
        
        // Generate AI summary automatically if there's data
        if (sellerData) {
          generateAiSummary(sellerData, complaintsData);
        }
      } catch (err: any) {
        handleFirestoreError(err, OperationType.GET, `sellers/${id}`);
        setError("Failed to load seller details.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !auth.currentUser || userRating === 0 || isSubmittingRating) return;

    setIsSubmittingRating(true);
    try {
      const ratingData = {
        seller_id: id,
        user_id: auth.currentUser.uid,
        rating: userRating,
        comment: comment.trim(),
        created_at: serverTimestamp(),
      };

      await addDoc(collection(db, 'ratings'), ratingData);

      // Update seller's average rating (simplified logic for demo)
      const newRatingCount = (seller?.rating_count || 0) + 1;
      const newAverageRating = ((seller?.average_rating || 0) * (seller?.rating_count || 0) + userRating) / newRatingCount;

      await updateDoc(doc(db, 'sellers', id), {
        rating_count: increment(1),
        average_rating: newAverageRating
      });

      setRatingSuccess(true);
      setComment('');
      setUserRating(0);
      
      // Refresh seller data
      const updatedSellerDoc = await getDoc(doc(db, 'sellers', id));
      if (updatedSellerDoc.exists()) {
        setSeller({ id: updatedSellerDoc.id, ...updatedSellerDoc.data() } as Seller);
      }
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'ratings');
      alert("Failed to submit rating. Please try again.");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Safe': return 'text-green-400 border-green-400/30 bg-green-400/10';
      case 'Warning': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case 'High Risk': return 'text-red-400 border-red-400/30 bg-red-400/10';
      default: return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-background relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin"></div>
            <Shield className="absolute inset-0 m-auto text-primary" size={40} />
          </div>
          <h2 className="text-2xl font-display font-bold gradient-text animate-pulse">Analyzing Profile...</h2>
          <p className="text-slate-400 mt-2">Accessing global threat intelligence</p>
        </div>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="min-h-screen pt-32 px-6 max-w-2xl mx-auto text-center bg-background relative overflow-hidden">
        <ScrollReveal>
          <div className="glass-card p-12 border-red-500/30 relative z-10">
            <ShieldAlert size={64} className="text-red-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">{error || "Seller not found"}</h2>
            <p className="text-gray-400 mb-8">We couldn't find the profile you're looking for. It might have been removed or the ID is incorrect.</p>
            <Link to="/dashboard" className="btn-primary flex items-center justify-center gap-2 mx-auto w-fit">
              <ArrowLeft size={20} /> Back to Search
            </Link>
          </div>
        </ScrollReveal>
      </div>
    );
  }

  const resolvedComplaints = complaints.filter(c => c.status === 'Approved').length;
  const activeComplaints = complaints.filter(c => c.status === 'Processing' || c.status === 'Under Review').length;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      <div className="pt-16 pb-12 px-6 max-w-7xl mx-auto relative z-10">
        <ScrollReveal>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary transition-colors mb-8 group">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </Link>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Seller Info */}
          <div className="lg:col-span-2 space-y-8">
            <ScrollReveal>
              <div className="glass-card p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -z-10"></div>
                
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 neon-glow-blue">
                      <PlatformIcon type={seller.platform_type} size={48} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h1 className="text-4xl font-bold tracking-tight">{seller.name}</h1>
                        {seller.isVerified && (
                          <BadgeCheck size={32} className="text-primary fill-primary/20" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <span className="text-slate-400 flex items-center gap-1.5 text-sm font-medium">
                          <PlatformIcon type={seller.platform_type} size={14} /> {seller.platform_id}
                        </span>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 ${getRiskColor(seller.risk_level)}`}>
                          {seller.risk_level}
                        </div>
                        {seller.average_rating !== undefined && (
                          <StarRating rating={seller.average_rating} count={seller.rating_count} size={18} />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 w-full md:w-auto">
                    <Link to="/report" className="flex-1 md:flex-none bg-accent text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all neon-glow-pink flex items-center justify-center gap-2">
                      <ShieldAlert size={20} /> Report Seller
                    </Link>
                    <button className="flex-1 md:flex-none btn-secondary">
                      <MessageSquare size={20} /> Ask AI
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/5">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Items/Services</p>
                    <div className="flex flex-wrap gap-2">
                      {seller.items_sold?.map((item, i) => (
                        <span key={i} className="text-sm text-slate-300 bg-white/5 px-2 py-1 rounded border border-white/10">{item}</span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Platform</p>
                    <p className="text-sm text-slate-300 font-medium">{seller.platform_type}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Verification Status</p>
                    <p className="text-sm text-green-400 flex items-center gap-1.5 font-bold">
                      <CheckCircle size={14} /> Active Profile
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* AI Summary Section */}
            <ScrollReveal delay={200}>
              <div className="glass-card p-8 bg-primary/5 border-primary/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Sparkles size={120} className="text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles size={24} className="text-primary" /> AI Profile Summary
                </h2>
                {isGeneratingSummary ? (
                  <div className="flex items-center gap-3 text-slate-400 py-4">
                    <Loader2 className="animate-spin text-primary" size={20} />
                    <p className="italic">AI is analyzing profile and complaint history...</p>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none">
                    <p className="text-slate-300 leading-relaxed italic text-lg">
                      "{aiSummary || "No summary available."}"
                    </p>
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* Rating System */}
            <ScrollReveal delay={300}>
              <div className="glass-card p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Star size={24} className="text-yellow-400" /> Rate this Seller
                </h2>
                
                <AnimatePresence mode="wait">
                  {ratingSuccess ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-green-400/10 border border-green-400/30 p-8 rounded-xl text-center"
                    >
                      <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-green-400 mb-2">Thank you for your feedback!</h3>
                      <p className="text-slate-400 mb-4">Your rating helps build a safer marketplace for everyone.</p>
                      <button 
                        onClick={() => setRatingSuccess(false)}
                        className="text-primary font-bold hover:underline"
                      >
                        Submit another rating
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmitRating} className="space-y-6">
                      <div className="flex flex-col items-center gap-4 p-8 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Your Rating</p>
                        <div className="flex items-center gap-3">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setUserRating(star)}
                              className="transition-transform hover:scale-125 active:scale-95"
                            >
                              <Star
                                size={44}
                                className={`${
                                  star <= (hoverRating || userRating)
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-slate-700'
                                } transition-colors`}
                              />
                            </button>
                          ))}
                        </div>
                        <p className="text-lg font-bold text-primary">
                          {userRating === 5 ? 'Excellent' : userRating === 4 ? 'Good' : userRating === 3 ? 'Average' : userRating === 2 ? 'Poor' : userRating === 1 ? 'Terrible' : 'Select a rating'}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Comment (Optional)</label>
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Share your experience with this seller..."
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-primary transition-colors min-h-[120px] resize-none text-slate-200"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={userRating === 0 || isSubmittingRating}
                        className="btn-primary w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmittingRating ? <Loader2 className="animate-spin" /> : <SendIcon size={20} />}
                        Submit Rating
                      </button>
                    </form>
                  )}
                </AnimatePresence>
              </div>
            </ScrollReveal>

            {/* Complaint History */}
            <ScrollReveal delay={400}>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Complaint History</h2>
                  <span className="text-sm text-slate-500 font-medium">{complaints.length} Total Reports</span>
                </div>

                {complaints.length === 0 ? (
                  <div className="glass-card p-12 text-center border-white/5">
                    <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">No complaints found</h3>
                    <p className="text-slate-400">This seller has a clean record in our database.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {complaints.map((complaint, index) => (
                      <ScrollReveal key={complaint.id} delay={index * 100}>
                        <ComplaintCard complaint={complaint} />
                      </ScrollReveal>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Stats & Analysis */}
          <div className="space-y-8">
            {/* Trust Score Card */}
            <ScrollReveal delay={200}>
              <div className="glass-card p-8 text-center relative overflow-hidden neon-glow-blue">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
                <h3 className="text-xl font-bold mb-8">Overall Trust Score</h3>
                
                <div className="relative w-48 h-48 mx-auto mb-8">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                      className="text-white/5 stroke-current"
                      strokeWidth="8"
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                    <motion.circle
                      initial={{ strokeDasharray: "0 251" }}
                      animate={{ strokeDasharray: `${(seller.trust_score / 100) * 251} 251` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className={`${seller.trust_score > 70 ? 'text-green-400' : seller.trust_score > 40 ? 'text-yellow-400' : 'text-red-400'} stroke-current`}
                      strokeWidth="8"
                      strokeLinecap="round"
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-black tracking-tighter">{seller.trust_score}</span>
                    <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Out of 100</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className={`w-3 h-3 rounded-full animate-pulse ${seller.trust_score > 70 ? 'bg-green-400' : seller.trust_score > 40 ? 'bg-yellow-400' : 'bg-red-400'}`}></div>
                  <span className={`font-bold uppercase tracking-widest text-sm ${seller.trust_score > 70 ? 'text-green-400' : seller.trust_score > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {seller.trust_score > 70 ? 'Highly Trusted' : seller.trust_score > 40 ? 'Moderate Risk' : 'High Risk Profile'}
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Complaint Stats */}
            <ScrollReveal delay={300}>
              <div className="glass-card p-8 space-y-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <ShieldAlert size={20} className="text-accent" /> Complaint Stats
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm font-medium">Confirmed Scams</span>
                    <span className="font-bold text-red-400">{resolvedComplaints}</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(resolvedComplaints / (complaints.length || 1)) * 100}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-red-400"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm font-medium">Under Review</span>
                    <span className="font-bold text-yellow-400">{activeComplaints}</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(activeComplaints / (complaints.length || 1)) * 100}%` }}
                      transition={{ duration: 1, delay: 0.7 }}
                      className="h-full bg-yellow-400"
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* AI Analysis Panel */}
            <ScrollReveal delay={400}>
              <div className="glass-card p-8 bg-secondary/5 border-secondary/20 relative overflow-hidden">
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-secondary/10 rounded-full blur-2xl"></div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles size={20} className="text-secondary" /> Why this score?
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6 font-medium">
                  Our AI analyzed {complaints.length} reports for this profile. 
                  {seller.trust_score < 50 
                    ? " The high volume of confirmed scam reports and non-delivery complaints significantly lowered the trust score."
                    : " This profile shows consistent positive history with minimal reported issues."}
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 text-xs text-slate-500">
                    <Info size={14} className="mt-0.5 flex-shrink-0" />
                    <span>Score is calculated based on report frequency, severity, and resolution status.</span>
                  </div>
                  <div className="flex items-start gap-3 text-xs text-slate-500">
                    <Info size={14} className="mt-0.5 flex-shrink-0" />
                    <span>Verified proof documents carry more weight in the final score.</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  );
};

