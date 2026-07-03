import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, doc, getDoc, setDoc, updateDoc, handleFirestoreError, OperationType } from './firebase';
import { UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { AIAssistant } from './components/AIAssistant';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { SellerDetailPage } from './pages/SellerDetailPage';
import { ReportPage } from './pages/ReportPage';
import { ComplaintsPage } from './pages/ComplaintsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { seedDatabase } from './seed';

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch or create user profile in Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          let profile: UserProfile;
          
          if (!userDoc.exists()) {
            // Create new user profile
            profile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              role: firebaseUser.email === 'dexter65t@gmail.com' ? 'admin' : 'user',
              displayName: firebaseUser.displayName || '',
              photoURL: firebaseUser.photoURL || ''
            };
            await setDoc(userDocRef, profile);
          } else {
            profile = userDoc.data() as UserProfile;
            // Ensure admin role for the specific email
            if (firebaseUser.email === 'dexter65t@gmail.com' && profile.role !== 'admin') {
              profile.role = 'admin';
              await updateDoc(userDocRef, { role: 'admin' });
            }
          }
          
          setUser(profile);
          
          // Seed database if empty and user is admin
          if (profile.role === 'admin') {
            seedDatabase();
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
        }
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-background text-white selection:bg-primary/30">
        <Navbar user={user} />
        
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/seller/:id" element={<SellerDetailPage />} />
            <Route path="/report" element={user ? <ReportPage /> : <Navigate to="/login" />} />
            <Route path="/complaints" element={user ? <ComplaintsPage /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
            <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboardPage /> : <Navigate to="/dashboard" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <AIAssistant />
        
        <footer className="py-12 px-6 border-t border-white/5 text-center text-gray-500 text-sm">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                <Shield className="text-primary w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white">ScamProfile</span>
            </div>
            <p>© 2026 Scam Profile Checker. All rights reserved. Protecting the digital marketplace.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Contact Support</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

import { Shield } from 'lucide-react';
