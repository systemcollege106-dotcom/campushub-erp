import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const STAFF_SECRET_CODE = 'SIRT2026'; // Aap is code ko kabhi bhi badal sakte hain

export default function AuthScreen({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [role, setRole] = useState('student');
  const [staffCode, setStaffCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {

        
         const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: role,
              college_id: collegeId,
            },
          },
        });
        


        
        if (signInError) throw signInError;

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        onAuthSuccess(data.user, profile || { role: 'student', full_name: email.split('@')[0] });
      } else {
        if (role !== 'student' && staffCode.trim() !== STAFF_SECRET_CODE) {
          throw new Error('Invalid Staff Access Code. Contact SIRT Admin.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          const newProfile = {
            id: data.user.id,
            full_name: fullName,
            email,
            role,
            college_id: collegeId,
          };
          const { error: profileError } = await supabase.from('profiles').insert([newProfile]);
          if (profileError) throw profileError;
          onAuthSuccess(data.user, newProfile);
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/sirt-logo.png"
            alt="SIRT Bhopal Logo"
            className="w-20 h-20 object-contain mb-3 rounded-xl bg-white p-1"
          />
          <h1 className="text-xl font-bold text-white">SIRT Bhopal</h1>
          <p className="text-xs text-slate-400">
            Sagar Institute of Research & Technology • CampusHub ERP
          </p>
        </div>

        <div className="flex bg-slate-800 rounded-lg p-1 mb-5">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
              isLogin ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
              !isLogin ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  RGPV Enrollment No. / Employee ID
                </label>
                <input
                  type="text"
                  required
                  value={collegeId}
                  onChange={(e) => setCollegeId(e.target.value)}
                  placeholder="e.g. 0133CS231001"
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Select Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                  <option value="tpo">TPO (Placement Cell)</option>
                  <option value="warden">Hostel Warden</option>
                </select>
              </div>

              {role !== 'student' && (
                <div>
                  <label className="block text-xs text-amber-400 mb-1">
                    Staff Access Code (Required for {role.toUpperCase()})
                  </label>
                  <input
                    type="password"
                    required
                    value={staffCode}
                    onChange={(e) => setStaffCode(e.target.value)}
                    placeholder="Enter SIRT Staff Code"
                    className="w-full px-3 py-2.5 bg-slate-800 border border-amber-500/50 rounded-lg text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@sirtbhopal.ac.in"
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 mt-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg font-semibold text-sm transition"
          >
            {loading ? 'Please wait...' : isLogin ? 'Sign In to SIRT ERP' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
