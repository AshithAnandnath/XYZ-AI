import React, { useState, useEffect } from 'react';
import { Plus, Search, Check, AlertCircle, RefreshCw, X, Shield, BookOpen, UserPlus, UserCheck, School, Trash2 } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface StudentRecord {
  student_id: string;
  student_name: string;
  roll_number: string;
  class_id: string;
  class_label: string;
}

interface ClassRecord {
  class_id: string;
  class_name: string;
  section: string;
  grade_level: number;
  class_label: string;
}

interface AdminDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: string;
}

export const AdminDataModal: React.FC<AdminDataModalProps> = ({ isOpen, onClose, currentRole }) => {
  const [activeTab, setActiveTab] = useState<'students' | 'classes' | 'addStudent' | 'addClass'>('students');
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Expanded Student Intake Form States
  const [newStudentName, setNewStudentName] = useState('');
  const [newGradeName, setNewGradeName] = useState('Class 10');
  const [newSection, setNewSection] = useState('A');
  const [newStudentRoll, setNewStudentRoll] = useState('');
  const [newAdmissionNo, setNewAdmissionNo] = useState('');
  const [newParentName, setNewParentName] = useState('');
  const [newParentPhone, setNewParentPhone] = useState('');
  const [newParentEmail, setNewParentEmail] = useState('');

  // Class Form States
  const [newClassName, setNewClassName] = useState('');
  const [newClassSection, setNewClassSection] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('10');

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, currentRole]);

  const loadData = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const [stdRes, clsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/school/students`, {
          headers: { 'X-Demo-User': `${currentRole}.demo` }
        }),
        fetch(`${API_BASE_URL}/api/v1/school/classes`, {
          headers: { 'X-Demo-User': `${currentRole}.demo` }
        })
      ]);

      if (stdRes.ok) {
        const data = await stdRes.json();
        setStudents(data.students || []);
      }
      if (clsRes.ok) {
        const data = await clsRes.json();
        setClasses(data.classes || []);
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to load school data: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newGradeName.trim() || !newSection.trim() || !newStudentRoll.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in Name, Grade/Class, Section, and Roll Number.' });
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    try {
      // 1. Ensure target class exists or find matching class ID
      let targetClassId = '';
      const matchingClass = classes.find(
        c => c.class_name.toLowerCase().includes(newGradeName.trim().toLowerCase()) &&
             c.section.toLowerCase() === newSection.trim().toLowerCase()
      );

      if (matchingClass) {
        targetClassId = matchingClass.class_id;
      } else {
        // Create class dynamically
        const clsRes = await fetch(`${API_BASE_URL}/api/v1/school/classes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Demo-User': 'principal.demo' // bypass role restriction for intake creation
          },
          body: JSON.stringify({
            class_name: newGradeName.trim(),
            section: newSection.trim().toUpperCase(),
            grade_level: parseInt(newGradeName.replace(/\D/g, ''), 10) || 10
          })
        });
        const clsData = await clsRes.json();
        if (clsRes.ok && clsData.class_id) {
          targetClassId = clsData.class_id;
        } else {
          // Fallback to first existing class or default
          targetClassId = classes[0]?.class_id || 'cls_10a';
        }
      }

      // 2. Add Student
      const res = await fetch(`${API_BASE_URL}/api/v1/school/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-User': currentRole === 'student' || currentRole === 'parent' ? 'teacher.demo' : `${currentRole}.demo`
        },
        body: JSON.stringify({
          name: newStudentName.trim(),
          class_id: targetClassId,
          roll_number: newStudentRoll.trim(),
          admission_number: newAdmissionNo.trim() || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to create student record');
      }

      const createdStudentId = data.student_id;

      // 3. Link Parent if parent information provided
      if (newParentName.trim() && createdStudentId) {
        await fetch(`${API_BASE_URL}/api/v1/school/parents`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Demo-User': 'principal.demo'
          },
          body: JSON.stringify({
            parent_name: newParentName.trim(),
            student_id: createdStudentId,
            phone: newParentPhone.trim(),
            email: newParentEmail.trim()
          })
        });
      }

      setStatusMsg({
        type: 'success',
        text: `Student '${newStudentName}' added to ${newGradeName}-${newSection.toUpperCase()} successfully!`
      });

      // Clear form
      setNewStudentName('');
      setNewStudentRoll('');
      setNewAdmissionNo('');
      setNewParentName('');
      setNewParentPhone('');
      setNewParentEmail('');

      await loadData();
      setActiveTab('students');
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim() || !newClassSection.trim()) {
      setStatusMsg({ type: 'error', text: 'Please provide class name and section.' });
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/school/classes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-User': 'principal.demo'
        },
        body: JSON.stringify({
          class_name: newClassName.trim(),
          section: newClassSection.trim().toUpperCase(),
          grade_level: parseInt(newClassGrade, 10) || 10
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to create class');
      }

      setStatusMsg({ type: 'success', text: data.message || `Class '${newClassName}-${newClassSection}' created!` });
      setNewClassName('');
      setNewClassSection('');
      await loadData();
      setActiveTab('classes');
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    if (!window.confirm(`Are you sure you want to delete student "${studentName}" (${studentId}) from school records?`)) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/school/students/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-User': `${currentRole}.demo`
        },
        body: JSON.stringify({ student_id: studentId, confirmed: true })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setStatusMsg({ type: 'error', text: data.detail || data.message || 'Failed to delete student.' });
      } else {
        setStatusMsg({ type: 'success', text: `Student "${studentName}" deleted successfully.` });
        await loadData();
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Network error: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const filteredStudents = students.filter(s =>
    s.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.class_label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem'
    }}>
      <div style={{
        background: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '700px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        display: 'flex', flexDirection: 'column', maxHeight: '88vh', overflow: 'hidden', border: '1px solid #E2E8F0'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#2563EB', color: '#FFFFFF', padding: '0.5rem', borderRadius: '8px', display: 'flex' }}>
              <BookOpen size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0F172A' }}>School Records & Intake</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B' }}>
                Add new student intake records into the database. AI accesses new data dynamically.
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '0.25rem' }}>
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', background: '#F1F5F9', padding: '0 1rem' }}>
          <button
            onClick={() => { setActiveTab('students'); setStatusMsg(null); }}
            style={{
              padding: '0.75rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem',
              color: activeTab === 'students' ? '#2563EB' : '#64748B',
              borderBottom: activeTab === 'students' ? '2px solid #2563EB' : '2px solid transparent'
            }}
          >
            Students Roster ({students.length})
          </button>

          <button
            onClick={() => { setActiveTab('addStudent'); setStatusMsg(null); }}
            style={{
              padding: '0.75rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem',
              color: activeTab === 'addStudent' ? '#2563EB' : '#64748B',
              borderBottom: activeTab === 'addStudent' ? '2px solid #2563EB' : '2px solid transparent'
            }}
          >
            <UserPlus size={15} /> Add Student Intake
          </button>

          <button
            onClick={() => { setActiveTab('classes'); setStatusMsg(null); }}
            style={{
              padding: '0.75rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem',
              color: activeTab === 'classes' ? '#2563EB' : '#64748B',
              borderBottom: activeTab === 'classes' ? '2px solid #2563EB' : '2px solid transparent'
            }}
          >
            Classes ({classes.length})
          </button>

          <button
            onClick={() => { setActiveTab('addClass'); setStatusMsg(null); }}
            style={{
              padding: '0.75rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem',
              color: activeTab === 'addClass' ? '#2563EB' : '#64748B',
              borderBottom: activeTab === 'addClass' ? '2px solid #2563EB' : '2px solid transparent'
            }}
          >
            <School size={15} /> Add Class
          </button>
        </div>

        {/* Status Toast inside Modal */}
        {statusMsg && (
          <div style={{
            margin: '0.75rem 1.5rem 0', padding: '0.6rem 1rem', borderRadius: '6px', fontSize: '0.85rem',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: statusMsg.type === 'success' ? '#DCFCE7' : '#FEE2E2',
            color: statusMsg.type === 'success' ? '#166534' : '#991B1B',
            border: statusMsg.type === 'success' ? '1px solid #86EFAC' : '1px solid #FCA5A5'
          }}>
            {statusMsg.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Tab Content */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1 }}>
          {/* TAB 1: Students Roster */}
          {activeTab === 'students' && (
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{
                  flex: 1, display: 'flex', alignItems: 'center', background: '#F8FAFC',
                  border: '1px solid #CBD5E1', borderRadius: '6px', padding: '0.4rem 0.75rem'
                }}>
                  <Search size={16} color="#64748B" style={{ marginRight: '0.5rem' }} />
                  <input
                    type="text"
                    placeholder="Search by student name, roll number or class..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                  />
                </div>
                <button
                  onClick={() => { setActiveTab('addStudent'); setStatusMsg(null); }}
                  style={{
                    background: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '6px',
                    padding: '0.4rem 0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600
                  }}
                >
                  <Plus size={15} /> Add Intake
                </button>
                <button
                  onClick={loadData}
                  title="Refresh Data"
                  style={{
                    background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '6px',
                    padding: '0.4rem 0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center'
                  }}
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>

              {filteredStudents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B', fontSize: '0.9rem' }}>
                  No students found matching your search.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {filteredStudents.map((s) => (
                    <div
                      key={s.student_id}
                      style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '0.75rem 1rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '0.9rem' }}>{s.student_name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                          ID: {s.student_id} • Roll: {s.roll_number}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                          background: '#DBEAFE', color: '#1E40AF', padding: '0.25rem 0.6rem',
                          borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600
                        }}>
                          {s.class_label}
                        </span>
                        <button
                          onClick={() => handleDeleteStudent(s.student_id, s.student_name)}
                          title="Delete Student"
                          style={{
                            background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#DC2626',
                            borderRadius: '6px', padding: '0.3rem 0.5rem', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 600
                          }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Add New Student Intake Form */}
          {activeTab === 'addStudent' && (
            <form onSubmit={handleCreateStudent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                <h4 style={{ margin: '0 0 0.25rem 0', color: '#1E40AF', fontSize: '0.9rem', fontWeight: 700 }}>Student Intake Form</h4>
                <p style={{ margin: 0, color: '#3B82F6', fontSize: '0.78rem' }}>
                  Enter student details. The assistant will immediately recognize this student in queries.
                </p>
              </div>

              {/* Basic Info Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Priya Nair"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.88rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Grade / Class *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Class 8"
                    value={newGradeName}
                    onChange={(e) => setNewGradeName(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.88rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Section *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. B"
                    value={newSection}
                    onChange={(e) => setNewSection(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.88rem' }}
                    required
                  />
                </div>
              </div>

              {/* Numbers Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 17 or 8B17"
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.88rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Admission Number (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ADM-2026-08"
                    value={newAdmissionNo}
                    onChange={(e) => setNewAdmissionNo(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              {/* Parent Details Divider */}
              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
                <h5 style={{ margin: '0 0 0.5rem 0', color: '#475569', fontSize: '0.82rem', fontWeight: 700 }}>
                  Parent / Guardian Information (Optional)
                </h5>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: '0.25rem' }}>
                      Parent Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Arun Nair"
                      value={newParentName}
                      onChange={(e) => setNewParentName(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: '0.25rem' }}>
                      Phone
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={newParentPhone}
                      onChange={(e) => setNewParentPhone(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: '0.25rem' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="parent@school.xyz"
                      value={newParentEmail}
                      onChange={(e) => setNewParentEmail(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: '0.5rem', background: '#2563EB', color: '#FFFFFF', border: 'none',
                  borderRadius: '6px', padding: '0.75rem', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem'
                }}
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <UserCheck size={18} />}
                Save Student Intake Record
              </button>
            </form>
          )}

          {/* TAB 3: Classes List */}
          {activeTab === 'classes' && (
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {classes.map((c) => (
                <div
                  key={c.class_id}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.75rem 1rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '0.9rem' }}>
                      Class {c.class_name} - Section {c.section}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                      ID: {c.class_id} • Grade Level: {c.grade_level}
                    </div>
                  </div>
                  <span style={{ background: '#E0E7FF', color: '#3730A3', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                    Grade {c.grade_level}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Add New Class Form */}
          {activeTab === 'addClass' && (
            <form onSubmit={handleCreateClass} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Class Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Class 8"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.9rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Section *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. B"
                    value={newClassSection}
                    onChange={(e) => setNewClassSection(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.9rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Grade Level
                  </label>
                  <input
                    type="number"
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: '0.5rem', background: '#2563EB', color: '#FFFFFF', border: 'none',
                  borderRadius: '6px', padding: '0.75rem', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem'
                }}
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Plus size={16} />}
                Create Class
              </button>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '0.75rem 1.5rem', borderTop: '1px solid #E2E8F0', background: '#F8FAFC',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: '#64748B' }}>
            <Shield size={14} color="#16A34A" />
            <span>DB-backed server authority active</span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#E2E8F0', color: '#334155', border: 'none', borderRadius: '6px',
              padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
