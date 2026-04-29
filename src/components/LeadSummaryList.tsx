import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, BookOpen, GraduationCap, Phone, Lock, Unlock, Eye, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Lead {
  id: string;
  address: string;
  studentClass: string;
  board: string;
  subject: string;
  percentage: number;
  status: 'pending' | 'unlocked';
  quotedRate: number;
  createdAt: any;
}

interface LeadDetails {
  parentName: string;
  mobile: string;
  studentName: string;
}

export default function LeadSummaryList({ isAdmin }: { isAdmin: boolean }) {
  const { t } = useTranslation();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [details, setDetails] = useState<{ [key: string]: LeadDetails }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leadsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead));
      setLeads(leadsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leads');
    });

    return unsubscribe;
  }, []);

  const fetchDetails = async (id: string) => {
    try {
      const detailDoc = await getDoc(doc(db, 'leads', id, 'private', 'details'));
      if (detailDoc.exists()) {
        setDetails(prev => ({ ...prev, [id]: detailDoc.data() as LeadDetails }));
      }
    } catch (error) {
      console.error("Access denied to details for lead:", id);
    }
  };

  const unlockLead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'leads', id), {
        status: 'unlocked',
        updatedAt: serverTimestamp()
      });
      fetchDetails(id);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading leads...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {leads.map((lead) => (
        <motion.div
          key={lead.id}
          layout
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xl shadow-slate-100/50 space-y-4"
        >
          <div className="flex justify-between items-start">
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              lead.status === 'unlocked' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {lead.status === 'unlocked' ? 'Unlocked Lead' : 'Awaiting Approval'}
            </span>
            <span className="text-xl font-black text-slate-800">₹{lead.quotedRate}/hr</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-600 font-medium">
              <MapPin size={16} className="text-orange-500" />
              <span>{lead.address}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <BookOpen size={16} className="text-blue-500" />
              <span>{lead.studentClass} • {lead.board}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <GraduationCap size={16} className="text-purple-500" />
              <span>{lead.subject} • {lead.percentage}%</span>
            </div>
          </div>

          <AnimatePresence>
            {details[lead.id] ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-4 border-t border-slate-100 space-y-3"
              >
                <div className="bg-slate-50 rounded-xl p-3 flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Parent / Student</span>
                  <span className="font-bold text-slate-800">{details[lead.id].parentName} ({details[lead.id].studentName})</span>
                </div>
                <div className="bg-orange-50 rounded-xl p-3 flex flex-col">
                  <span className="text-[10px] text-orange-400 font-bold uppercase">Contact</span>
                  <a href={`tel:${details[lead.id].mobile}`} className="font-bold text-orange-700 flex items-center gap-2">
                    <Phone size={14} /> {details[lead.id].mobile}
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="pt-4 border-t border-dashed border-slate-200">
                 {lead.status === 'unlocked' ? (
                   <button
                    onClick={() => fetchDetails(lead.id)}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
                   >
                     <Eye size={16} /> View Contact Details
                   </button>
                 ) : (
                   <div className="flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-400 rounded-xl font-bold text-sm cursor-not-allowed">
                     <Lock size={16} /> Locked by Admin
                   </div>
                 )}
              </div>
            )}
          </AnimatePresence>

          {isAdmin && (
             <div className="pt-4 flex gap-2">
                <button
                  onClick={() => unlockLead(lead.id)}
                  disabled={lead.status === 'unlocked'}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-bold text-xs ${
                    lead.status === 'unlocked' ? 'bg-slate-100 text-slate-400' : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  <Unlock size={14} /> Unlock for Tutors
                </button>
             </div>
          )}
        </motion.div>
      ))}
      {leads.length === 0 && (
        <div className="md:col-span-2 text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
           No enquiry leads available.
        </div>
      )}
    </div>
  );
}
