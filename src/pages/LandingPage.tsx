import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Search, AlertTriangle, CheckCircle, ArrowRight, Zap, Users, ShieldAlert, Globe, Lock, Cpu } from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';

export const LandingPage: React.FC = () => {
  const features = [
    { 
      icon: <Search size={24} className="text-primary" />, 
      title: "Real-time Verification", 
      description: "Search and verify sellers across multiple platforms instantly with our distributed scanning engine." 
    },
    { 
      icon: <Shield size={24} className="text-secondary" />, 
      title: "Trust Scoring", 
      description: "Our AI-driven scoring system helps you identify safe sellers using multi-vector analysis." 
    },
    { 
      icon: <AlertTriangle size={24} className="text-accent" />, 
      title: "Scam Reporting", 
      description: "Report suspicious activities and protect the community with decentralized threat intelligence." 
    },
  ];

  const steps = [
    { number: "01", title: "Search Profile", description: "Enter the seller's username or platform ID." },
    { number: "02", title: "Analyze Score", description: "Review trust scores and complaint history." },
    { number: "03", title: "Trade Safely", description: "Make informed decisions and avoid scams." },
  ];

  const stats = [
    { label: "Reports Filed", value: "12,450+" },
    { label: "Verified Users", value: "8,200+" },
    { label: "Threats Blocked", value: "4,100+" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pt-6 pb-24 px-6 max-w-7xl mx-auto relative z-10">
        {/* Hero Section */}
        <section className="relative py-4 flex flex-col items-center text-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border-primary/30 text-primary text-sm font-bold mb-8">
              <Zap size={16} /> New: AI-Powered Scam Detection v2.0
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9]">
              SECURE YOUR <br />
              <span className="gradient-text">DIGITAL TRUST</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
              The ultimate cybersecurity platform to scan, verify, and report suspicious sellers across Instagram, Facebook, WhatsApp, and more.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/dashboard" className="btn-primary w-full sm:w-auto text-lg px-10 py-5">
                Start Scanning <ArrowRight size={22} />
              </Link>
              <Link to="/report" className="btn-secondary w-full sm:w-auto text-lg px-10 py-5">
                Report a Scam
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="glass-card p-10 text-center group hover:bg-white/5 transition-all duration-500">
                <h3 className="text-5xl font-black text-white mb-3 group-hover:scale-110 transition-transform duration-500">{stat.value}</h3>
                <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black mb-6">ELITE PROTECTION</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">Everything you need to stay safe in the digital marketplace with enterprise-grade security tools.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div key={i} className="glass-card p-10 hover:neon-glow-blue transition-all duration-500 group h-full flex flex-col">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-8 border border-white/10 group-hover:border-primary/50 transition-all duration-500 group-hover:scale-110">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-slate-400 text-base leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tech Stack Section */}
        <section className="py-32">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
              POWERED BY <br />
              <span className="text-primary">ADVANCED AI</span>
            </h2>
            <p className="text-slate-400 text-lg mb-16 leading-relaxed max-w-3xl mx-auto">
              Our proprietary neural network analyzes millions of data points across social platforms to detect patterns of fraudulent behavior before they affect you.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              {[
                { icon: <Globe className="text-primary" size={40} />, title: "Global Intelligence Network", desc: "Real-time data from 150+ countries." },
                { icon: <Lock className="text-secondary" size={40} />, title: "End-to-End Encryption", desc: "Your reports and data are fully secured." },
                { icon: <Cpu className="text-accent" size={40} />, title: "Neural Analysis", desc: "Deep learning models for risk prediction." },
              ].map((item, i) => (
                <div key={i} className="glass-card p-8 hover:bg-white/5 transition-colors flex flex-col items-center text-center">
                  <div className="mb-6 bg-white/5 p-4 rounded-2xl border border-white/10">{item.icon}</div>
                  <h4 className="font-bold text-white text-xl mb-3">{item.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-32">
          <div className="glass-card p-12 md:p-20 relative overflow-hidden">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-6xl font-black mb-6">PROTOCOL</h2>
              <p className="text-slate-400 text-lg">Protect yourself in three simple steps.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative">
              {steps.map((step, i) => (
                <div key={i} className="relative flex flex-col items-center text-center group">
                  <div className="text-8xl font-black text-white/5 absolute -top-12 left-1/2 -translate-x-1/2 select-none group-hover:text-primary/10 transition-colors duration-500">
                    {step.number}
                  </div>
                  <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-8 border border-primary/20 z-10 group-hover:scale-110 transition-transform duration-500">
                    <CheckCircle size={32} className="text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 z-10">{step.title}</h3>
                  <p className="text-slate-400 text-base z-10 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 text-center">
          <div className="glass-card p-16 md:p-24 relative overflow-hidden group">
            <h2 className="text-5xl md:text-7xl font-black mb-8 leading-tight">
              READY TO <br />
              <span className="gradient-text">SECURE YOUR TRADES?</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium">
              Join thousands of users who are making the digital world safer one report at a time.
            </p>
            <Link to="/dashboard" className="btn-primary mx-auto w-fit text-xl px-12 py-6 shadow-2xl">
              Get Started Now <ArrowRight size={24} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
