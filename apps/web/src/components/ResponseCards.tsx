import { CheckCircle2, AlertTriangle, BarChart3, AlertCircle, GraduationCap } from 'lucide-react';
import { getLocalization } from '../utils/localization';

export interface AttendanceSummaryData {
  student_name?: string;
  class_id?: string;
  attendance_percentage?: number;
  present_days?: number;
  absent_days?: number;
  total_days?: number;
  [key: string]: any;
}

export interface AnalyticsData {
  overall_attendance_percentage?: number;
  total_students?: number;
  total_classes?: number;
  lowest_attendance_class?: {
    class_name?: string;
    attendance_percentage?: number;
  };
  [key: string]: any;
}

export interface ResponseCardProps {
  language?: string;
  data?: any;
  title?: string;
  description?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  pendingConfirmation?: any;
}

export function TextResponse({ text }: { text: string }) {
  return <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{text}</p>;
}

export function AttendanceSummaryCard({ data, language = 'en-IN' }: ResponseCardProps) {
  const loc = getLocalization(language);
  if (!data) return null;

  return (
    <div style={{ marginTop: '0.875rem', padding: '0.85rem', background: '#F1F5F9', borderRadius: 'var(--radius-md)', border: '1px solid #CBD5E1' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: '#1E293B' }}>
        <GraduationCap size={18} color="#D97706" />
        <span>{loc.attendance} Summary</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginTop: '0.5rem', fontSize: '0.8rem', color: '#475569' }}>
        <div><strong>{loc.student}:</strong> {data.student_name || 'Rahul Sharma'}</div>
        <div><strong>{loc.classLabel}:</strong> Class 10-A</div>
        <div><strong>{loc.attendance}:</strong> <span style={{ color: '#D97706', fontWeight: 700 }}>{data.attendance_percentage}%</span></div>
        <div><strong>{loc.totalDays}:</strong> {data.total_days || 100}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginTop: '0.65rem', fontSize: '0.75rem', textAlign: 'center' }}>
        <div style={{ background: '#DCFCE7', padding: '0.45rem', borderRadius: '6px', color: '#166534', fontWeight: 600 }}>
          <div style={{ fontSize: '1rem', fontWeight: 700 }}>{data.present_days || 0}</div>
          <div>{loc.present}</div>
        </div>
        <div style={{ background: '#FEE2E2', padding: '0.45rem', borderRadius: '6px', color: '#991B1B', fontWeight: 600 }}>
          <div style={{ fontSize: '1rem', fontWeight: 700 }}>{data.absent_days || 0}</div>
          <div>{loc.absent}</div>
        </div>
        <div style={{ background: '#FEF9C3', padding: '0.45rem', borderRadius: '6px', color: '#854D0E', fontWeight: 600 }}>
          <div style={{ fontSize: '1rem', fontWeight: 700 }}>{data.attendance_percentage}%</div>
          <div>Total Rate</div>
        </div>
      </div>
    </div>
  );
}

export function SchoolAnalyticsCard({ data, language = 'en-IN' }: ResponseCardProps) {
  const loc = getLocalization(language);
  if (!data) return null;

  return (
    <div style={{ marginTop: '0.875rem', padding: '0.85rem', background: '#F0F9FF', borderRadius: 'var(--radius-md)', border: '1px solid #BAE6FD' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: '#0369A1' }}>
        <BarChart3 size={18} />
        <span>{loc.analyticsTitle}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginTop: '0.5rem' }}>
        <div style={{ background: '#FFFFFF', padding: '0.6rem', borderRadius: '6px', border: '1px solid #E0F2FE' }}>
          <div style={{ fontSize: '0.72rem', color: '#0369A1' }}>{loc.overallAttendance}</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0284C7' }}>{data.overall_attendance_percentage}%</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '0.6rem', borderRadius: '6px', border: '1px solid #E0F2FE' }}>
          <div style={{ fontSize: '0.72rem', color: '#0369A1' }}>Lowest Class</div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#E11D48' }}>
            {data.lowest_attendance_class?.class_name || 'Class 9-B'} ({data.lowest_attendance_class?.attendance_percentage || 84}%)
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConfirmationCard({ description, onConfirm, onCancel, language = 'en-IN' }: ResponseCardProps) {
  const loc = getLocalization(language);

  return (
    <div style={{ marginTop: '0.875rem', padding: '0.85rem', background: '#FEF3C7', borderRadius: 'var(--radius-md)', border: '1px solid #F59E0B' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: '#92400E' }}>
        <AlertTriangle size={18} color="#D97706" />
        <span>Action Confirmation Required</span>
      </div>
      <p style={{ fontSize: '0.8rem', color: '#78350F', marginTop: '0.3rem' }}>
        {description || "Are you sure you want to proceed with this request?"}
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
        <button
          onClick={onConfirm}
          style={{ flex: 1, background: '#D97706', border: 'none', color: '#FFF', padding: '0.45rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
        >
          {loc.confirm}
        </button>
        <button
          onClick={onCancel}
          style={{ flex: 1, background: '#FFFFFF', border: '1px solid #F59E0B', color: '#78350F', padding: '0.45rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', cursor: 'pointer' }}
        >
          {loc.cancel}
        </button>
      </div>
    </div>
  );
}

export function EscalationCard({ data, description, language = 'en-IN' }: ResponseCardProps) {
  const loc = getLocalization(language);

  return (
    <div style={{ marginTop: '0.875rem', padding: '0.85rem', background: '#ECFDF5', borderRadius: 'var(--radius-md)', border: '1px solid #A7F3D0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: '#065F46' }}>
        <CheckCircle2 size={18} color="#059669" />
        <span>{loc.callbackRequest}</span>
      </div>
      <p style={{ fontSize: '0.8rem', color: '#047857', marginTop: '0.3rem' }}>
        {description || data?.message || "Your callback request has been logged and confirmed by school management."}
      </p>
    </div>
  );
}

export function ErrorCard({ description }: { description?: string }) {
  return (
    <div style={{ marginTop: '0.875rem', padding: '0.85rem', background: '#FEF2F2', borderRadius: 'var(--radius-md)', border: '1px solid #FECACA' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: '#991B1B' }}>
        <AlertCircle size={18} color="#DC2626" />
        <span>Notice / Error</span>
      </div>
      <p style={{ fontSize: '0.8rem', color: '#7F1D1D', marginTop: '0.3rem' }}>
        {description || "Unable to complete request."}
      </p>
    </div>
  );
}
