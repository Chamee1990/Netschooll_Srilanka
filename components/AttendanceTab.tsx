
import React, { useState } from 'react';
import { Student, UserRole } from '../types';
import { markAttendance } from '../services/dataService';
import { Calendar, Search, CheckCircle, XCircle, Lock } from 'lucide-react';

interface AttendanceTabProps {
  students: Student[];
  onUpdate: () => void;
  userRole: UserRole;
}

const AttendanceTab: React.FC<AttendanceTabProps> = ({ students, onUpdate, userRole }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterClass, setFilterClass] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [processing, setProcessing] = useState<string | null>(null);

  const classes = ['All', ...Array.from(new Set(students.map(s => s.classGrade)))];
  const isReadOnly = userRole === 'viewer';

  const handleMark = async (studentId: string, status: 'Present' | 'Absent') => {
    if (isReadOnly) return;
    setProcessing(studentId);
    try {
        await markAttendance(studentId, selectedDate, status);
        onUpdate();
    } catch (e) {
        alert("Failed to mark attendance");
    } finally {
        setProcessing(null);
    }
  };

  const filteredStudents = students.filter(s => {
    const matchesClass = filterClass === 'All' || s.classGrade === filterClass;
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const getStatus = (student: Student) => {
    const record = student.attendance.find(a => a.date === selectedDate);
    return record ? record.status : null;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header / Controls */}
      <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2 px-3 border"
            />
          </div>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2 px-3 border"
          >
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="relative w-full md:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search student..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2 px-3 border"
          />
        </div>
      </div>

      {isReadOnly && (
          <div className="bg-yellow-50 p-2 text-center text-xs text-yellow-700 border-b border-yellow-100 flex items-center justify-center gap-2">
              <Lock size={12}/> View Only Mode - Attendance marking disabled
          </div>
      )}

      {/* List */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
              <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredStudents.map((student) => {
              const status = getStatus(student);
              const isProcessing = processing === student.id;
              
              return (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex flex-col">
                        <span>{student.name}</span>
                        <span className="text-xs text-gray-500">{student.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.classGrade}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${status === 'Present' ? 'bg-green-100 text-green-800' : 
                        status === 'Absent' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                      {status || 'Not Marked'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className={`flex justify-center space-x-2 ${isReadOnly || isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
                      <button
                        onClick={() => handleMark(student.id, 'Present')}
                        className={`p-2 rounded-full transition-colors ${status === 'Present' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400 hover:bg-green-200 hover:text-green-700'}`}
                        title="Mark Present"
                      >
                        <CheckCircle size={20} />
                      </button>
                      <button
                        onClick={() => handleMark(student.id, 'Absent')}
                        className={`p-2 rounded-full transition-colors ${status === 'Absent' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400 hover:bg-red-200 hover:text-red-700'}`}
                        title="Mark Absent"
                      >
                        <XCircle size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                  No students found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTab;
