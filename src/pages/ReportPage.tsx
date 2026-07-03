import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Upload, Send, AlertCircle, Loader2, CheckCircle, ArrowLeft, Instagram, Facebook, MessageSquare, Send as TelegramIcon, Globe, ShieldCheck, FileText, Info, X, Image as ImageIcon, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, storage, collection, addDoc, getDocs, query, where, Timestamp, handleFirestoreError, OperationType } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { PlatformType, Seller } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';

export const ReportPage: React.FC = () => {
  const [sellerName, setSellerName] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('Instagram');
  const [platformId, setPlatformId] = useState('');
  const [category, setCategory] = useState('Non-delivery');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ url: string; type: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const categories = [
    'Non-delivery',
    'Fake Product',
    'Payment Fraud',
    'Account Hijacking',
    'Impersonation',
    'Other'
  ];

  const platforms: PlatformType[] = ['Instagram', 'Facebook', 'WhatsApp', 'Telegram', 'Other'];

  useEffect(() => {
    if (!auth.currentUser) {
      navigate('/login');
    }
  }, [navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
      
      const newPreviews = newFiles.map(file => ({
        url: URL.createObjectURL(file),
        type: file.type.startsWith('video/') ? 'video' : 'image'
      }));
      setPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      const newPreviews = [...prev];
      URL.revokeObjectURL(newPreviews[index].url);
      newPreviews.splice(index, 1);
      return newPreviews;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setIsLoading(true);
    setError(null);

    try {
      // 1. Find or create seller
      const sellerQuery = query(
        collection(db, 'sellers'),
        where('platform_type', '==', platform),
        where('platform_id', '==', platformId)
      );
      const sellerSnapshot = await getDocs(sellerQuery);
      
      let sellerId = '';
      if (sellerSnapshot.empty) {
        try {
          const newSeller = await addDoc(collection(db, 'sellers'), {
            name: sellerName,
            platform_type: platform,
            platform_id: platformId,
            trust_score: 50, // Initial neutral score
            risk_level: 'Warning',
            items_sold: [],
            isVerified: false,
            created_at: Timestamp.now()
          });
          sellerId = newSeller.id;
        } catch (err: any) {
          handleFirestoreError(err, OperationType.CREATE, 'sellers');
        }
      } else {
        sellerId = sellerSnapshot.docs[0].id;
      }

      // 2. Upload files to Storage
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fileRef = ref(storage, `evidence/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        uploadedUrls.push(url);
      }

      // 3. Create complaint
      try {
        await addDoc(collection(db, 'complaints'), {
          seller_id: sellerId,
          user_id: auth.currentUser.uid,
          platform_type: platform,
          category,
          description,
          proof_urls: uploadedUrls,
          status: 'Processing',
          created_at: Timestamp.now()
        });
      } catch (err: any) {
        handleFirestoreError(err, OperationType.CREATE, 'complaints');
      }

      setIsSuccess(true);
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err: any) {
      console.error("Submission error:", err);
      setError("Failed to submit report. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center relative overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="glass-card p-12 text-center max-w-md w-full neon-glow-blue relative z-10"
        >
          <div className="w-24 h-24 bg-green-400 rounded-3xl flex items-center justify-center mx-auto mb-8 neon-glow-blue rotate-12">
            <CheckCircle size={48} className="text-background" />
          </div>
          <h2 className="text-4xl font-black mb-4 tracking-tight">REPORT FILED</h2>
          <p className="text-slate-400 mb-10 leading-relaxed">
            Thank you for contributing to the global threat database. Your report is being analyzed by our neural engine.
            <br /><br />
            <span className="text-primary font-black uppercase tracking-widest text-xs">Identity Protection Active</span>
          </p>
          <div className="flex items-center justify-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-widest">
            <Loader2 className="animate-spin" size={14} />
            Redirecting to dashboard
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      

      <div className="pt-16 pb-24 px-6 max-w-5xl mx-auto relative z-10">
        <ScrollReveal direction="down">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary transition-colors mb-10 group font-bold uppercase tracking-widest text-xs">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Intelligence
          </Link>

          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center neon-glow-pink">
                <ShieldAlert className="text-accent w-7 h-7" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">SUBMIT THREAT REPORT</h1>
            </div>
            <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
              Provide detailed intelligence about suspicious entities. Your contribution helps protect the entire ecosystem from fraudulent actors.
            </p>
          </div>
        </ScrollReveal>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <ScrollReveal direction="left" delay={0.1}>
              <div className="glass-card p-10 space-y-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -z-10 group-hover:bg-primary/10 transition-colors"></div>
                <h3 className="text-2xl font-black flex items-center gap-3 tracking-tight">
                  <ShieldCheck size={24} className="text-primary" /> TARGET IDENTIFICATION
                </h3>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Entity Name / Shop Name</label>
                  <input
                    type="text"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    required
                    placeholder="e.g. NovaCart Global"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-primary transition-all text-lg font-medium placeholder:text-slate-700"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Platform Vector</label>
                    <div className="relative">
                      <select
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value as any)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-bold text-slate-300"
                      >
                        {platforms.map(p => (
                          <option key={p} value={p} className="bg-slate-900">{p}</option>
                        ))}
                      </select>
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <Globe size={18} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Platform Identifier</label>
                    <input
                      type="text"
                      value={platformId}
                      onChange={(e) => setPlatformId(e.target.value)}
                      required
                      placeholder="@username or ID"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-primary transition-all text-lg font-medium placeholder:text-slate-700"
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="left" delay={0.2}>
              <div className="glass-card p-10 space-y-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full blur-3xl -z-10 group-hover:bg-secondary/10 transition-colors"></div>
                <h3 className="text-2xl font-black flex items-center gap-3 tracking-tight">
                  <Upload size={24} className="text-secondary" /> EVIDENCE LOGS
                </h3>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Upload Screenshots/Videos</label>
                  
                  <div className="relative border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-secondary/50 transition-colors bg-white/5 text-center cursor-pointer group/upload">
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center group-hover/upload:scale-110 transition-transform">
                        <Upload size={24} className="text-secondary" />
                      </div>
                      <div>
                        <p className="text-slate-300 font-bold">Click or drag files to upload</p>
                        <p className="text-slate-500 text-sm mt-1">Support for JPG, PNG, MP4</p>
                      </div>
                    </div>
                  </div>

                  {previews.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                      {previews.map((preview, index) => (
                        <div key={index} className="relative group/preview rounded-xl overflow-hidden bg-white/5 border border-white/10 aspect-square">
                          {preview.type === 'image' ? (
                            <img src={preview.url} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-black/50">
                              <Film size={32} className="text-slate-400" />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 text-white rounded-full opacity-0 group-hover/preview:opacity-100 transition-all z-20"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-start gap-2 p-4 bg-secondary/5 rounded-2xl border border-secondary/10 mt-4">
                    <Info size={16} className="text-secondary mt-0.5 shrink-0" />
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Upload clear screenshots of conversations, payment receipts, or any other relevant evidence. High-quality proof increases verification speed.
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <ScrollReveal direction="right" delay={0.3} className="h-full">
              <div className="glass-card p-10 space-y-8 h-full flex flex-col relative overflow-hidden group neon-glow-pink">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -z-10 group-hover:bg-accent/10 transition-colors"></div>
                <h3 className="text-2xl font-black flex items-center gap-3 tracking-tight">
                  <AlertCircle size={24} className="text-accent" /> INCIDENT ANALYSIS
                </h3>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Threat Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-accent transition-all appearance-none cursor-pointer font-bold text-slate-300"
                  >
                    {categories.map(c => (
                      <option key={c} value={c} className="bg-slate-900">{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3 flex-1 flex flex-col">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Detailed Intelligence</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    placeholder="Describe the incident, payment methods used, and interaction timeline..."
                    className="w-full flex-1 bg-white/5 border border-white/10 rounded-2xl py-5 px-6 focus:outline-none focus:border-accent transition-all resize-none min-h-[250px] text-lg font-medium placeholder:text-slate-700"
                  ></textarea>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-400 p-5 rounded-2xl flex items-center gap-4 text-sm font-bold"
                  >
                    <AlertCircle size={24} />
                    {error}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-accent text-white py-6 rounded-2xl font-black text-xl hover:opacity-90 transition-all neon-glow-pink flex items-center justify-center gap-3 mt-6 group shadow-2xl"
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                  TRANSMIT REPORT
                </button>
                
                <div className="flex items-center gap-2 justify-center mt-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <ShieldCheck size={14} className="text-primary" />
                  Secured by AES-256 Encryption
                </div>
              </div>
            </ScrollReveal>
          </div>
        </form>
      </div>
    </div>
  );
};
