import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { GraduationCap, Mail, Lock, Loader2, AlertCircle, Database } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { seedDemoData } from '../lib/demoData';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // 1. Try lookup by UID
      let userDoc = await getDoc(doc(db, 'users', user.uid));
      
      // 2. Fallback: Try lookup by Email (for users created by Admin before first login)
      if (!userDoc.exists()) {
        try {
          userDoc = await getDoc(doc(db, 'users', user.email!));
          
          // If found by email, migrate to UID-based document for future logins
          if (userDoc.exists()) {
            const userData = userDoc.data();
            await setDoc(doc(db, 'users', user.uid), {
              ...userData,
              uid: user.uid
            });
            // Optional: delete the email-based doc to clean up
            // await deleteDoc(doc(db, 'users', user.email!));
          }
        } catch (e) {
          console.warn("Migration check failed:", e);
          // If we can't even read by email, we'll fall through to the userDoc.exists() check below
        }
      }
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const role = userData.role;
        navigate(`/${role}`);
      } else {
        setError('User profile not found. Please contact admin.');
        await auth.signOut();
      }
    } catch (err: any) {
      console.error(err);
      setError('Invalid credentials or user does not exist.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('This will create demo accounts and sample data. Continue?')) return;
    setSeeding(true);
    try {
      const demoUsers = [
        { email: 'admin@school.com', password: 'admin123', role: 'admin' },
        { email: 'teacher@school.com', password: 'teacher123', role: 'teacher' },
        { email: 'student@school.com', password: 'student123', role: 'student' }
      ];

      const uids: any = {};

      for (const user of demoUsers) {
        try {
          const res = await createUserWithEmailAndPassword(auth, user.email, user.password);
          uids[user.role] = res.user.uid;
        } catch (e: any) {
          if (e.code === 'auth/email-already-in-use') {
            const res = await signInWithEmailAndPassword(auth, user.email, user.password);
            uids[user.role] = res.user.uid;
          } else {
            throw e;
          }
        }
      }

      // Ensure we are logged in as the admin to perform seeding
      await signInWithEmailAndPassword(auth, 'admin@school.com', 'admin123');
      
      await seedDemoData(uids);
      alert('Demo data seeded! You can now login with the credentials shown below.');
    } catch (err: any) {
      console.error(err);
      alert('Error seeding data: ' + err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-200">
            <GraduationCap className="text-white w-10 h-10" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          EduStream SMS
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in to your school account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-200/50 sm:rounded-2xl sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-shake">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="admin@school.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Sign in'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">School Portal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
