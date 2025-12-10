
import React from 'react';
import { Student } from '../types';
import { X, User, DollarSign, Calendar, BookOpen } from 'lucide-react';

interface StudentProfileModalProps {
  student: Student;
  onClose: () => void;
}

const StudentProfileModal: React.FC<StudentProfileModalProps> = ({ student, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200">
        
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-indigo-600"/>
            </div>
            <div>
                <h3 className="text-xl font-bold text-gray-900">{student.name}</h3>
                <p className="text-sm text-gray-500">{student.id} | {student.classGrade}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-8">
            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl">
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Guardian</p>
                    <p className="font-medium text-gray-800">{student.guardianName}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Contact</p>
                    <p className="font-medium text-gray-800">{student.phone}</p>
                    {student.whatsapp && <p className="text-xs text-gray-600">WhatsApp: {student.whatsapp}</p>}
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Address</p>
                    <p className="font-medium text-gray-800">{student.address || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Joined</p>
                    <p className="font-medium text-gray-800">{student.admissionDate}</p>
                </div>
            </div>

            {/* Fee History */}
            <div>
                <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-4 pb-2 border-b">
                    <DollarSign className="h-5 w-5 text-indigo-500"/> Fee History ({new Date().getFullYear()})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {student.fees.filter(f => f.year === new Date().getFullYear()).map((fee, idx) => (
                        <div key={idx} className={`p-3 rounded-lg border text-center ${fee.status === 'Paid' ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
                            <p className="text-xs font-semibold text-gray-500 uppercase">{fee.month}</p>
                            <p className={`font-bold text-sm mt-1 ${fee.status === 'Paid' ? 'text-green-600' : 'text-red-500'}`}>
                                {fee.status === 'Paid' ? 'PAID' : 'DUE'}
                            </p>
                            {fee.status === 'Paid' && (
                                <div className="mt-1">
                                    <p className="text-[10px] text-gray-500">{fee.paidDate}</p>
                                    {fee.paymentSlip && <p className="text-[9px] text-gray-400 truncate w-full" title={fee.paymentSlip.receiptNo}>{fee.paymentSlip.receiptNo}</p>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Attendance Summary */}
            <div>
                 <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-4 pb-2 border-b">
                    <Calendar className="h-5 w-5 text-indigo-500"/> Recent Attendance
                </h4>
                <div className="bg-white border rounded-lg overflow-hidden">
                    {student.attendance.length > 0 ? (
                         <div className="divide-y divide-gray-100">
                            {student.attendance.slice(-5).reverse().map((att, i) => (
                                <div key={i} className="flex justify-between p-3 text-sm">
                                    <span className="text-gray-600">{att.date}</span>
                                    <span className={`font-medium ${att.status === 'Present' ? 'text-green-600' : 'text-red-600'}`}>
                                        {att.status}
                                    </span>
                                </div>
                            ))}
                         </div>
                    ) : (
                        <p className="p-4 text-center text-gray-500 text-sm">No attendance records yet.</p>
                    )}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default StudentProfileModal;
