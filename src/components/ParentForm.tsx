import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { getAdminAlert, calculateRate } from '../services/geminiService';

const schema = z.object({
  parentName: z.string().min(2),
  address: z.string().min(5),
  mobile: z.string().regex(/^[0-9]{10}$/, "Invalid mobile number (10 digits)"),
  studentName: z.string().min(2),
  age: z.number().min(5).max(20),
  sex: z.enum(['Male', 'Female', 'Other']),
  studentClass: z.string(),
  board: z.string(),
  subject: z.string(),
  lastYearMarks: z.number().min(0),
  totalMarks: z.number().min(1),
});

type FormData = z.infer<typeof schema>;

export default function ParentForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useTranslation();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      sex: 'Male',
      studentClass: 'Class 5',
      board: 'State Board'
    }
  });

  const lastMarks = watch('lastYearMarks');
  const totalMarks = watch('totalMarks');
  const percentage = (lastMarks && totalMarks) ? (lastMarks / totalMarks) * 100 : 0;

  const onSubmit = async (data: FormData) => {
    try {
      const { rate, level } = calculateRate(percentage);
      
      const leadDoc = {
        ...data,
        percentage: Number(percentage.toFixed(2)),
        status: 'pending',
        quotedRate: rate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // 1. Create the lead summary
      const leadRef = await addDoc(collection(db, 'leads'), leadDoc);

      // 2. Create the private details
      const privateDetailsRef = doc(db, 'leads', leadRef.id, 'private', 'details');
      await setDoc(privateDetailsRef, {
        parentName: data.parentName,
        mobile: data.mobile,
        studentName: data.studentName,
        createdAt: serverTimestamp()
      });

      // 3. Trigger Gemini Alert (Log it/Store it for Admin)
      const alertMsg = await getAdminAlert({ address: data.address, percentage });
      console.log("Admin Alert Generated:", alertMsg);

      alert(`Lead submitted successfully! Admin will contact you. Suggested Rate: ₹${rate}/hr (${level})`);
      onSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'leads');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('name')}</label>
        <input {...register('parentName')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="e.g. Rahul Patil" />
        {errors.parentName && <p className="text-xs text-red-500">{errors.parentName.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('mobile')}</label>
        <input {...register('mobile')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="10 Digit Mobile" />
        {errors.mobile && <p className="text-xs text-red-500">{errors.mobile.message}</p>}
      </div>

      <div className="md:col-span-2 space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('address')}</label>
        <textarea {...register('address')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="e.g. Cidco Sector N-5, Sambhajinagar" rows={2} />
        {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('student_name')}</label>
        <input {...register('studentName')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
      </div>

      <div className="flex gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('student_age')}</label>
          <input type="number" {...register('age', { valueAsNumber: true })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('student_sex')}</label>
          <select {...register('sex')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('student_class')}</label>
        <select {...register('studentClass')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
          {[5,6,7,8,9,10].map(c => <option key={c} value={`Class ${c}`}>Class {c}</option>)}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('board')}</label>
        <select {...register('board')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
          <option value="CBSE">CBSE</option>
          <option value="ICSE">ICSE</option>
          <option value="State Board">State Board</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700">{t('subject')}</label>
        <input {...register('subject')} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="e.g. Mathematics" />
      </div>

       <div className="flex gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('last_marks')}</label>
          <input type="number" {...register('lastYearMarks', { valueAsNumber: true })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-sm font-bold text-slate-700">{t('total_marks')}</label>
          <input type="number" {...register('totalMarks', { valueAsNumber: true })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
        </div>
      </div>

      <div className="md:col-span-2 bg-orange-50 p-4 rounded-2xl flex items-center justify-between border border-orange-100">
        <span className="font-bold text-orange-900">{t('percentage')}</span>
        <span className="text-2xl font-black text-orange-600">{percentage.toFixed(1)}%</span>
      </div>

      <button
        disabled={isSubmitting}
        type="submit"
        className="md:col-span-2 w-full bg-orange-600 text-white font-bold py-4 rounded-2xl hover:bg-orange-700 transition-all disabled:opacity-50 mt-4 active:scale-[0.98]"
      >
        {isSubmitting ? 'Submitting...' : t('submit')}
      </button>
    </form>
  );
}
