
import React, { useState, useEffect } from 'react';
import { Student, TuteDefinition, UserRole } from '../types';
import { updateTuteStatus, getTuteDefinitions, createTuteDefinition } from '../services/dataService';
import { BookOpen, Plus, Check, Lock, Loader2 } from 'lucide-react';

interface TutesTabProps {
  students: Student[];
  onUpdate: () => void;
  userRole: UserRole;
}

const TutesTab: React.FC<TutesTabProps> = ({ students, onUpdate, userRole }) => {
  const [tuteDefs, setTuteDefs] = useState<TuteDefinition[]>([]);
  const [selectedTuteId, setSelectedTuteId] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTuteTitle, setNewTuteTitle] = useState('');
  const [newTuteClass, setNewTuteClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);

  const isReadOnly = userRole === 'viewer';

  const loadDefs = async () => {
      const loadedTutes = await getTuteDefinitions();
      setTuteDefs(loadedTutes);
      if (loadedTutes.length > 0 && !selectedTuteId) {
          setSelectedTuteId(loadedTutes[0].id);
      }
  };

  useEffect(() => {
    loadDefs();
  }, [students]);

  const handleCreateTute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTuteTitle && newTuteClass) {
        setLoading(true);
        try {
            const newTute = await createTuteDefinition(newTuteTitle, newTuteClass);
            setTuteDefs([...tuteDefs, newTute]);
            setSelectedTuteId(newTute.id);
            setShowAddModal(false);
            setNewTuteTitle('');
            setNewTuteClass('');
        } catch (e) {
            alert("Error creating tute");
        } finally {
            setLoading(false);
        }
    }
  };

  const currentTute = tuteDefs.find(t => t.id === selectedTuteId);
  const eligibleStudents = currentTute 
    ? students.filter(s => s.classGrade === currentTute.classGrade)
    : [];

  const handleToggleIssue = async (student: Student) => {
    if (isReadOnly) return;
    if (!currentTute) return;
    
    setProcessing(student.id);
    const existingRecord = student.tutes.find(t => t.tuteId === currentTute.id);
    const isIssued = existingRecord?.issued || false;
    
    try {
        await updateTuteStatus(student.id, currentTute.id, currentTute.title, !isIssued);
        onUpdate();
    } catch(e) {
        alert("Failed to update status");
    } finally {
        setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 w-full md:w-auto">
            <BookOpen className="text-indigo-600 h-5 w-5"/>
            <span className="font-medium text-gray-700">Select Tute:</span>
            <select
                value={selectedTuteId}
                onChange={(e) => setSelectedTuteId(e.target.value)}
                className="block w-full md:w-64 rounded-md border-gray-300 shadow-sm border py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
                <option value="" disabled>Select a tute</option>
                {tuteDefs.map(t => (
                    <option key={t.id} value={t.id}>{t.title} ({t.classGrade})</option>
                ))}
            </select>
        </div>
        
        {!isReadOnly && (
            <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium w-full md:w-auto justify-center"
            >
                <Plus size={16}/> New Tute
            </button>
        )}
      </div>

      {/* Main List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
            <div>
                <h3 className="font-semibold text-gray-800">
                    {currentTute ? `Issuing: ${currentTute.title}` : 'Select a tute to start issuing'}
                </h3>
                {currentTute && (
                    <div className="text-xs text-gray-500 mt-1">
                        Class: {currentTute.classGrade} | 
                        Issued: {eligibleStudents.filter(s => s.tutes.find(t => t.tuteId === currentTute.id)?.issued).length} / {eligibleStudents.length}
                    </div>
                )}
            </div>
            {isReadOnly && <div className="text-xs text-yellow-600 flex items-center gap-1"><Lock size={12}/> View Only</div>}
        </div>

        {currentTute ? (
            <ul className="divide-y divide-gray-200">
                {eligibleStudents.map(student => {
                    const record = student.tutes.find(t => t.tuteId === currentTute.id);
                    const isIssued = record?.issued || false;
                    const isProcessing = processing === student.id;

                    return (
                        <li key={student.id} className="p-4 hover:bg-gray-50 flex items-center justify-between transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-10 rounded-full ${isIssued ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{student.name}</p>
                                    <p className="text-xs text-gray-500">ID: {student.id}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                {isIssued && (
                                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                                        Issued: {record?.issuedDate}
                                    </span>
                                )}
                                <button
                                    onClick={() => handleToggleIssue(student)}
                                    disabled={isReadOnly || isProcessing}
                                    className={`flex items-center justify-center h-8 w-8 rounded-full border transition-all
                                        ${isIssued 
                                            ? 'bg-green-600 border-green-600 text-white' 
                                            : 'bg-white border-gray-300 text-gray-300'
                                        }
                                        ${!isReadOnly ? 'hover:border-indigo-500 hover:text-indigo-500 cursor-pointer' : 'cursor-default opacity-60'}
                                    `}
                                >
                                    {isProcessing ? <Loader2 className="animate-spin h-4 w-4"/> : <Check size={16} />}
                                </button>
                            </div>
                        </li>
                    );
                })}
                {eligibleStudents.length === 0 && (
                    <li className="p-8 text-center text-gray-500">No students found in {currentTute.classGrade}.</li>
                )}
            </ul>
        ) : (
            <div className="p-10 text-center text-gray-400">
                <BookOpen className="mx-auto h-12 w-12 mb-4 opacity-20"/>
                <p>Please select or create a tute to manage distribution.</p>
            </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 animate-in zoom-in duration-200">
                  <h3 className="text-lg font-bold mb-4 text-gray-900">Add New Tute</h3>
                  <form onSubmit={handleCreateTute} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Tute Title / Topic</label>
                          <input 
                            required
                            type="text" 
                            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            value={newTuteTitle}
                            onChange={e => setNewTuteTitle(e.target.value)}
                            placeholder="e.g. Physics - Mechanics II"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Target Class</label>
                          <select 
                            required
                            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            value={newTuteClass}
                            onChange={e => setNewTuteClass(e.target.value)}
                          >
                              <option value="">Select Class</option>
                              {Array.from(new Set(students.map(s => s.classGrade))).map(c => (
                                  <option key={c} value={c}>{c}</option>
                              ))}
                          </select>
                      </div>
                      <div className="flex justify-end gap-2 mt-6">
                          <button 
                            type="button" 
                            onClick={() => setShowAddModal(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit" 
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 flex items-center gap-1"
                          >
                               {loading && <Loader2 className="animate-spin h-4 w-4"/>} Create Tute
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default TutesTab;
