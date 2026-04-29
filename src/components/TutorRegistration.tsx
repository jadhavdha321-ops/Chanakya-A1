import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

import { GraduationCap } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2),
  address: z.string().min(5),
  mobile: z.string().regex(/^[0-9]{10}$/),
  dob: z.string(),
  age: z.number().min(18),
  sex: z.string(),
  qualification: z.string().min(2),
  readiness: z.object({
    math5_8: z.boolean(),
    science5_8: z.boolean(),
    math9_10: z.boolean(),
    physics9_10: z.boolean(),
    chemistry9_10: z.boolean(),
    biology9_10: z.boolean(),
    allSubjects5_10: z.boolean(),
  })
});

type FormData = z.infer<typeof schema>;

export default function TutorRegistration({ onComplete }: { onComplete: () => void }) {
  const { t } = useTranslation();
  const [step, setStep] = useState<'auth' | 'form'>('auth');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      readiness: {
        math5_8: false,
        science5_8: false,
        math9_10: false,
        physics9_10: false,
        chemistry9_10: false,
        biology9_10: false,
        allSubjects5_10: false
      }
    }
  });

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, new GoogleAuthProvider());
      setStep('form');
    } catch (error) {
      console.error(error);
      alert("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!auth.currentUser) return;
    try {
      setLoading(true);
      await setDoc(doc(db, 'tutors', auth.currentUser.uid), {
        ...data,
        userId: auth.currentUser.uid,
        email: auth.currentUser.email,
        status: 'inactive',
        securityDepositPaid: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      alert("Registration submitted! Please pay ₹2,000 security deposit to Dhananjay Jadhav (9373940672) for activation.");
      onComplete();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tutors');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'auth') {
    return (
      <div className="text-center space-y-6 flex flex-col items-center py-12">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-4">
          <GraduationCap size={40} />
        </div>
        <h3 className="text-xl font-bold text-slate-800">Become a Tutor</h3>
        <p className="text-slate-500 max-w-sm mx-auto">
          Start by signing in with your Google account to create your tutor profile.
        </p>
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="bg-white border-2 border-slate-200 px-8 py-3 rounded-xl font-bold flex items-center gap-3 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          Continue with Google
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('name')}</label>
          <input {...register('name')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" />
          {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('mobile')}</label>
          <input {...register('mobile')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" />
          {errors.mobile && <p className="text-xs text-red-500 font-medium">{errors.mobile.message}</p>}
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('address')}</label>
          <input {...register('address')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" placeholder="Local Sambhajinagar address" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('tutor_dob')}</label>
          <input type="date" {...register('dob')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-bold text-slate-700">Age</label>
            <input type="number" {...register('age', { valueAsNumber: true })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" />
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-sm font-bold text-slate-700">Sex</label>
            <select {...register('sex')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('qualification')}</label>
          <input {...register('qualification')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none" placeholder="e.g. M.Sc Mathematics, B.Tech" />
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">{t('subject_readiness')}</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { id: 'math5_8', label: t('math5_8') },
            { id: 'science5_8', label: t('science5_8') },
            { id: 'math9_10', label: t('math9_10') },
            { id: 'physics9_10', label: t('physics9_10') },
            { id: 'chemistry9_10', label: t('chemistry9_10') },
            { id: 'biology9_10', label: t('biology9_10') },
            { id: 'allSubjects5_10', label: t('allSubjects5_10') },
          ].map((subj) => (
            <label key={subj.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-orange-100">
              <input type="checkbox" {...register(`readiness.${subj.id}` as any)} className="w-5 h-5 accent-orange-600" />
              <span className="text-sm font-medium text-slate-700">{subj.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-orange-50 p-4 rounded-xl text-orange-800 text-sm font-medium border border-orange-100">
        {t('security_deposit_info')}
      </div>

      <button
        disabled={loading}
        type="submit"
        className="w-full bg-orange-600 text-white font-bold py-4 rounded-2xl hover:bg-orange-700 transition-all disabled:opacity-50"
      >
        {loading ? 'Processing...' : t('register')}
      </button>
    </form>
  );
}

