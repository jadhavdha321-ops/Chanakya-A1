import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Users, GraduationCap, CheckCircle, XCircle, ShieldCheck, Wallet, Phone } from 'lucide-react';
import LeadSummaryList from './LeadSummaryList';

interface Tutor {
  id: string;
  name: string;
  mobile: string;
  qualification: string;
  status: 'active' | 'inactive';
  securityDepositPaid: boolean;
  email: string;
}

export default function AdminDashboard() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'leads' | 'tutors'>('leads');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'tutors'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tutorsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tutor));
      setTutors(tutorsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tutors');
    });

    return unsubscribe;
  }, []);

  const toggleTutorStatus = async (id: string, currentStatus: string) => {
    try {
      await updateDoc(doc(db, 'tutors', id), {
        status: currentStatus === 'active' ? 'inactive' : 'active',
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tutors/${id}`);
    }
  };

  const toggleDepositStatus = async (id: string, currentDeposit: boolean) => {
    try {
      await updateDoc(doc(db, 'tutors', id), {
        securityDepositPaid: !currentDeposit,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, `tutors/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Admin Console</h1>
          <p className="text-slate-500">Welcome back, Dhananjay Jadhav. Manage your leads and tutors.</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200 self-start">
          <button
            onClick={() => setActiveSubTab('leads')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${
              activeSubTab === 'leads' ? 'bg-orange-600 text-white shadow-md shadow-orange-100' : 'text-slate-500'
            }`}
          >
            Leads
          </button>
          <button
            onClick={() => setActiveSubTab('tutors')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${
              activeSubTab === 'tutors' ? 'bg-orange-600 text-white shadow-md shadow-orange-100' : 'text-slate-500'
            }`}
          >
            Tutors
          </button>
        </div>
      </header>

      {activeSubTab === 'leads' ? (
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-slate-400 font-bold uppercase text-xs tracking-widest">
            <Users size={16} /> Recent Parent Enquiries
          </div>
          <LeadSummaryList isAdmin={true} />
        </section>
      ) : (
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-slate-400 font-bold uppercase text-xs tracking-widest">
            <GraduationCap size={16} /> Registered Tutors
          </div>
          <div className="overflow-x-auto bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tutor Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Qualification</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Deposit</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {tutors.map((tutor) => (
                  <tr key={tutor.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{tutor.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{tutor.id}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{tutor.qualification}</td>
                    <td className="px-6 py-4 text-sm">
                       <a href={`tel:${tutor.mobile}`} className="flex items-center gap-1 font-bold text-slate-700">
                         <Phone size={12} /> {tutor.mobile}
                       </a>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleDepositStatus(tutor.id, tutor.securityDepositPaid)}
                        className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 ${
                          tutor.securityDepositPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        <Wallet size={12} /> {tutor.securityDepositPaid ? 'Paid' : 'Unpaid'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                       <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded ${
                         tutor.status === 'active' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                       }`}>
                         {tutor.status}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button
                         onClick={() => toggleTutorStatus(tutor.id, tutor.status)}
                         className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                           tutor.status === 'active' 
                             ? 'text-red-600 hover:bg-red-50' 
                             : 'bg-emerald-600 text-white hover:bg-emerald-700'
                         }`}
                       >
                         {tutor.status === 'active' ? 'Deactivate' : 'Activate Profile'}
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {tutors.length === 0 && (
              <div className="p-20 text-center text-slate-400">No tutors registered yet.</div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
