import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, LogIn, Chrome, AlertCircle, Loader2, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { loginWithGoogle, auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { ScrollReveal } from '../components/ScrollReveal';

export const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || "Failed to login with Google");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden px-6">
      
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[120px] -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <ScrollReveal direction="up">
        <div className="glass-card w-full max-w-lg p-10 md:p-16 neon-glow-blue relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-accent"></div>
          
          <div className="flex flex-col items-center text-center mb-12">
            <div className="relative mb-8">
              <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center neon-glow-blue rotate-12 group-hover:rotate-0 transition-transform duration-500 shadow-2xl">
                <Shield className="text-background w-10 h-10" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full flex items-center justify-center border-4 border-background animate-bounce">
                <Zap size={14} className="text-white" />
              </div>
            </div>
            <h2 className="text-4xl font-black mb-4 tracking-tight uppercase">
              {isLogin ? 'SYSTEM ACCESS' : 'ENROLL AGENT'}
            </h2>
            <p className="text-slate-500 text-sm font-medium max-w-xs mx-auto leading-relaxed">
              {isLogin 
                ? 'Enter your encrypted credentials to access the global threat intelligence network.' 
                : 'Join the decentralized defense network and start securing the digital marketplace.'}
            </p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-500/10 border border-red-500/30 text-red-400 p-5 rounded-2xl flex items-center gap-4 mb-8 text-sm font-bold"
            >
              <AlertCircle size={24} />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleEmailAuth} className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Secure Email</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="agent@network.com"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:border-primary transition-all text-lg font-medium placeholder:text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Access Key</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:border-primary transition-all text-lg font-medium placeholder:text-slate-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-background py-5 rounded-2xl font-black text-xl hover:opacity-90 transition-all neon-glow-blue flex items-center justify-center gap-3 mt-6 shadow-2xl group"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : (isLogin ? <LogIn size={24} className="group-hover:translate-x-1 transition-transform" /> : <ShieldCheck size={24} />)}
              {isLogin ? 'INITIALIZE SESSION' : 'CREATE PROTOCOL'}
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.3em]">
              <span className="bg-[#0B0F1A] px-6 text-slate-600">OR AUTHENTICATE VIA</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full glass-card py-5 rounded-2xl font-black text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-4 border-white/5 group"
          >
            <Chrome size={24} className="text-primary group-hover:rotate-[360deg] transition-transform duration-700" />
            <span className="tracking-tight">GOOGLE SECURE LOGIN</span>
          </button>

          <p className="text-center mt-10 text-sm font-medium text-slate-500">
            {isLogin ? "New to the network?" : "Already an agent?"}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-black hover:underline ml-1 uppercase tracking-widest text-xs"
            >
              {isLogin ? 'Enroll Now' : 'Access Session'}
            </button>
          </p>
          
          <div className="flex items-center gap-2 justify-center mt-12 text-[10px] font-bold text-slate-700 uppercase tracking-widest">
            <ShieldCheck size={14} />
            AES-256 Encrypted Connection
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
