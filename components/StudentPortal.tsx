
import React, { useEffect, useState } from 'react';
import { Student, User } from '../types';
import { getStudents } from '../services/dataService';
import { LogOut, User as UserIcon, Calendar, DollarSign, BookOpen, Clock, AlertCircle } from 'lucide-react';

interface StudentPortalProps {
  currentUser: User;
  onLogout: () => void;
}

const StudentPortal: React.FC<StudentPortalProps> = ({ currentUser, onLogout }) => {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
        if (currentUser.linkedStudentId) {
            try {
                const students = await getStudents();
                const found = students.find(s => s.id === currentUser.linkedStudentId);
                setStudent(found || null);
            } catch (e) {
                console.error("Error loading student data", e);
            }
        }
        setLoading(false);
    };
    
    fetchStudentData();
  }, [currentUser]);

  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );
  }

  if (!student) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
              <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
                  <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4"/>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">Profile Not Found</h2>
                  <p className="text-gray-500 mb-6">Your user account is not correctly linked to a student profile. Please contact the administrator.</p>
                  <button 
                    onClick={onLogout}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                      Log Out
                  </button>
              </div>
          </div>
      )
  }

  // Calculations
  const currentYear = new Date().getFullYear();
  const feeRecords = student.fees.filter(f => f.year === currentYear);
  const totalDue = feeRecords.filter(f => f.status === 'Not Paid').length;
  const attendanceCount = student.attendance.filter(a => a.status === 'Present').length;
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
              <div className="flex items-center gap-3">
                  <div className="bg-indigo-600 p-2 rounded-lg">
                      <BookOpen className="text-white h-5 w-5" />
                  </div>
                  <span className="text-lg font-bold text-gray-800 hidden sm:block">EduTrack Student Portal</span>
              </div>
              <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                      <p className="text-sm font-medium text-gray-900">{student.name}</p>
                      <p className="text-xs text-gray-500">{student.id}</p>
                  </div>
                  <button 
                    onClick={onLogout} 
                    className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors px-3 py-1 rounded-md hover:bg-gray-100"
                  >
                      <LogOut size={18} /> <span className="hidden sm:inline">Logout</span>
                  </button>
              </div>
          </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          
          {/* Welcome & Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Profile Card */}
              <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6">
                      <div className="flex items-start justify-between">
                          <div>
                              <h2 className="text-2xl font-bold text-gray-800 mb-1">Welcome back, {student.name.split(' ')[0]}!</h2>
                              <p className="text-gray-500 text-sm mb-4">Here is your academic overview for {currentYear}.</p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                  <div>
                                      <span className="text-gray-400 block text-xs uppercase tracking-wider font-semibold">Class</span>
                                      <span className="font-medium text-gray-800">{student.classGrade}</span>
                                  </div>
                                  <div>
                                      <span className="text-gray-400 block text-xs uppercase tracking-wider font-semibold">Guardian</span>
                                      <span className="font-medium text-gray-800">{student.guardianName}</span>
                                  </div>
                                  <div>
                                      <span className="text-gray-400 block text-xs uppercase tracking-wider font-semibold">Phone</span>
                                      <span className="font-medium text-gray-800">{student.phone}</span>
                                  </div>
                                  <div>
                                      <span className="text-gray-400 block text-xs uppercase tracking-wider font-semibold">Address</span>
                                      <span className="font-medium text-gray-800 truncate">{student.address || 'N/A'}</span>
                                  </div>
                              </div>
                          </div>
                          <div className="hidden sm:flex h-16 w-16 bg-indigo-50 rounded-full items-center justify-center">
                              <UserIcon className="h-8 w-8 text-indigo-500"/>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-6">
                  <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-green-100 text-green-600">
                          <Clock className="h-6 w-6"/>
                      </div>
                      <div>
                          <p className="text-sm text-gray-500 font-medium">Days Present</p>
                          <h3 className="text-2xl font-bold text-gray-800">{attendanceCount}</h3>
                      </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${totalDue > 0 ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'}`}>
                          <DollarSign className="h-6 w-6"/>
                      </div>
                      <div>
                          <p className="text-sm text-gray-500 font-medium">Due Payments</p>
                          <h3 className="text-2xl font-bold text-gray-800">{totalDue > 0 ? `${totalDue} Months` : 'All Clear'}</h3>
                      </div>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Fee History */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                      <h3 className="font-bold text-gray-800 flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-indigo-500"/> Fee History ({currentYear})
                      </h3>
                  </div>
                  <div className="p-5">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {feeRecords.map((fee, idx) => (
                              <div key={idx} className={`p-3 rounded-lg border text-center transition-all ${fee.status === 'Paid' ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 opacity-75'}`}>
                                  <p className="text-xs font-semibold text-gray-500 uppercase">{fee.month}</p>
                                  <p className={`font-bold text-sm mt-1 ${fee.status === 'Paid' ? 'text-green-600' : 'text-red-500'}`}>
                                      {fee.status === 'Paid' ? 'PAID' : 'DUE'}
                                  </p>
                                  {fee.status === 'Paid' && fee.paymentSlip && (
                                    <p className="text-[10px] text-gray-400 mt-1 truncate">
                                        {fee.paymentSlip.receiptNo}
                                    </p>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

              {/* Tutes & Attendance */}
              <div className="space-y-6">
                  
                  {/* Attendance List */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                       <div className="p-5 border-b border-gray-100 bg-gray-50">
                          <h3 className="font-bold text-gray-800 flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-indigo-500"/> Recent Attendance
                          </h3>
                       </div>
                       <div className="max-h-64 overflow-y-auto">
                          {student.attendance.length > 0 ? (
                              <table className="min-w-full divide-y divide-gray-100">
                                  <tbody className="bg-white divide-y divide-gray-50">
                                      {student.attendance.slice().reverse().map((att, i) => (
                                          <tr key={i}>
                                              <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">{att.date}</td>
                                              <td className="px-6 py-3 whitespace-nowrap text-right text-sm">
                                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${att.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                      {att.status}
                                                  </span>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          ) : (
                              <p className="p-6 text-center text-gray-400 text-sm">No attendance records found.</p>
                          )}
                       </div>
                  </div>

                  {/* Tutes List */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                       <div className="p-5 border-b border-gray-100 bg-gray-50">
                          <h3 className="font-bold text-gray-800 flex items-center gap-2">
                              <BookOpen className="h-4 w-4 text-indigo-500"/> Tute Materials
                          </h3>
                       </div>
                       <div className="p-0">
                          {student.tutes.length > 0 ? (
                              <ul className="divide-y divide-gray-100">
                                  {student.tutes.map((tute, i) => (
                                      <li key={i} className="px-6 py-3 flex justify-between items-center">
                                          <span className="text-sm font-medium text-gray-700">{tute.title}</span>
                                          <span className={`text-xs px-2 py-1 rounded border ${tute.issued ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                                              {tute.issued ? 'Issued' : 'Pending'}
                                          </span>
                                      </li>
                                  ))}
                              </ul>
                          ) : (
                              <p className="p-6 text-center text-gray-400 text-sm">No tutes assigned yet.</p>
                          )}
                       </div>
                  </div>

              </div>

          </div>

      </main>
    </div>
  );
};

export default StudentPortal;
