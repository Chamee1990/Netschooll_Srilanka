
import React, { useState } from 'react';
import { Student, UserRole, FeeRecord } from '../types';
import { updateFeeStatus } from '../services/dataService';
import { DollarSign, Edit2, X, Check, MessageCircle, Lock, Printer, Loader2 } from 'lucide-react';

interface FeesTabProps {
  students: Student[];
  onUpdate: () => void;
  userRole: UserRole;
}

const FeesTab: React.FC<FeesTabProps> = ({ students, onUpdate, userRole }) => {
  const currentYear = new Date().getFullYear();
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const [selectedMonth, setSelectedMonth] = useState<string>(months[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [filterClass, setFilterClass] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Not Paid'>('All');
  
  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState<{
    studentId: string;
    studentName: string;
    amount: number;
    status: 'Paid' | 'Not Paid';
    paidDate: string;
  } | null>(null);
  
  const classes = ['All', ...Array.from(new Set(students.map(s => s.classGrade)))];
  const isReadOnly = userRole === 'viewer';

  const getFeeRecord = (student: Student) => {
    return student.fees.find(f => f.month === selectedMonth && f.year === selectedYear);
  };

  const getArrears = (student: Student) => {
    return student.fees.filter(f => f.status === 'Not Paid').reduce((acc, curr) => ({
      count: acc.count + 1,
      amount: acc.amount + curr.amount
    }), { count: 0, amount: 0 });
  };

  const openEditModal = (student: Student) => {
    if (isReadOnly) return;
    const record = getFeeRecord(student);
    setEditData({
        studentId: student.id,
        studentName: student.name,
        amount: record?.amount || student.monthlyFeeAmount,
        status: record?.status || 'Not Paid',
        paidDate: record?.paidDate || new Date().toISOString().split('T')[0]
    });
    setEditModalOpen(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editData) {
        setSaving(true);
        try {
            await updateFeeStatus(
                editData.studentId, 
                selectedMonth,
                selectedYear,
                editData.status, 
                editData.amount, 
                editData.paidDate
            );
            setEditModalOpen(false);
            setEditData(null);
            onUpdate();
        } catch (e) {
            alert("Error updating fee status");
        } finally {
            setSaving(false);
        }
    }
  };

  const handlePrintReceipt = (student: Student, feeRecord: FeeRecord) => {
    if (!feeRecord || feeRecord.status !== 'Paid') return;

    const receiptWindow = window.open('', '_blank', 'width=800,height=800');
    if (receiptWindow) {
      const receiptNo = feeRecord.paymentSlip?.receiptNo || 'N/A';
      
      receiptWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${receiptNo}</title>
            <style>
              body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #333; background: #555; display: flex; justify-content: center; }
              .receipt-container { width: 100%; max-width: 700px; background: white; padding: 50px; border-radius: 4px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); position: relative; }
              .header { border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-start; }
              .brand h1 { font-size: 32px; font-weight: 800; color: #4f46e5; margin: 0; letter-spacing: -1px; }
              .brand p { margin: 5px 0 0; color: #6b7280; font-size: 14px; }
              .receipt-meta { text-align: right; }
              .receipt-title { font-size: 24px; font-weight: bold; text-transform: uppercase; color: #111827; margin: 0; }
              .receipt-no { font-family: monospace; color: #6b7280; margin-top: 5px; font-size: 16px; }
              
              .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
              .info-group h3 { font-size: 11px; text-transform: uppercase; color: #9ca3af; letter-spacing: 1px; margin-bottom: 8px; font-weight: 700; }
              .info-group p { font-size: 16px; font-weight: 500; color: #111827; margin: 0 0 4px 0; }
              .info-group .sub { font-size: 14px; color: #6b7280; font-weight: 400; }
              
              .payment-details { background: #f9fafb; border-radius: 12px; padding: 25px; margin-bottom: 30px; border: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
              .payment-details .label { font-size: 14px; color: #6b7280; font-weight: 500; margin-bottom: 5px; }
              .payment-details .value { font-size: 18px; font-weight: 600; color: #111827; }
              .payment-details .amount { font-size: 36px; font-weight: 800; color: #4f46e5; }
              
              .footer { text-align: center; margin-top: 60px; padding-top: 30px; border-top: 1px dashed #e5e7eb; color: #9ca3af; font-size: 12px; }
              .qr-placeholder { width: 100px; height: 100px; background: #f3f4f6; border: 2px solid #e5e7eb; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; border-radius: 8px; }
              
              @media print {
                body { background: white; padding: 0; }
                .receipt-container { box-shadow: none; border: none; padding: 0; }
                .no-print { display: none; }
              }
              
              .btn-print { position: fixed; bottom: 30px; right: 30px; background: #4f46e5; color: white; padding: 15px 30px; border-radius: 50px; text-decoration: none; font-weight: bold; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4); font-family: sans-serif; cursor: pointer; }
              .btn-print:hover { background: #4338ca; }
            </style>
          </head>
          <body>
            <div class="receipt-container">
              <div class="header">
                <div class="brand">
                  <h1>EduTrack Pro</h1>
                  <p>Excellence in Education</p>
                </div>
                <div class="receipt-meta">
                  <h2 class="receipt-title">Payment Receipt</h2>
                  <div class="receipt-no">#${receiptNo}</div>
                </div>
              </div>
              
              <div class="info-grid">
                <div class="info-group">
                  <h3>Student Details</h3>
                  <p>${student.name}</p>
                  <p class="sub">ID: ${student.id}</p>
                  <p class="sub">Class: ${student.classGrade}</p>
                </div>
                <div class="info-group">
                  <h3>Payer / Guardian</h3>
                  <p>${student.guardianName}</p>
                  <p class="sub">${student.phone}</p>
                  <p class="sub">${student.address || ''}</p>
                </div>
                <div class="info-group">
                  <h3>Payment For</h3>
                  <p>${feeRecord.month} ${feeRecord.year}</p>
                  <p class="sub">Monthly Tuition Fee</p>
                </div>
                <div class="info-group">
                  <h3>Date & Time</h3>
                  <p>${feeRecord.paidDate}</p>
                  <p class="sub">Generated: ${new Date().toLocaleTimeString()}</p>
                </div>
              </div>

              <div class="payment-details">
                <div>
                  <div class="label">Payment Status</div>
                  <div class="value" style="color: #059669; display: flex; align-items: center; gap: 5px;">
                     ✅ PAID
                  </div>
                </div>
                <div style="text-align: right;">
                  <div class="label">Total Amount Paid</div>
                  <div class="amount">LKR ${feeRecord.amount}.00</div>
                </div>
              </div>

              <div class="footer">
                <div class="qr-placeholder">
                    <!-- Placeholder QR -->
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><rect x="7" y="7" width="3" height="3"></rect><rect x="14" y="7" width="3" height="3"></rect><rect x="7" y="14" width="3" height="3"></rect><rect x="14" y="14" width="3" height="3"></rect></svg>
                </div>
                <p>Thank you for your payment!</p>
                <p>This is a computer-generated document. No signature is required.</p>
                <p>EduTrack Pro Management System</p>
              </div>
            </div>
            
            <button class="btn-print no-print" onclick="window.print()">Print / Save as PDF</button>

            <script>
              // Auto print on load
              setTimeout(() => {
                  window.print();
              }, 500);
            </script>
          </body>
        </html>
      `);
      receiptWindow.document.close();
    }
  };

  const sendWhatsAppReminder = (student: Student) => {
    const record = getFeeRecord(student);
    const arrears = getArrears(student);
    const currentAmount = record ? record.amount : student.monthlyFeeAmount;
    const isCurrentPending = !record || record.status === 'Not Paid';
    
    // Sanitize phone number (prefer whatsapp number, fallback to phone)
    const rawPhone = student.whatsapp || student.phone;
    const phone = rawPhone.replace(/[^0-9]/g, '');
    
    let message = `Dear Parent,\n\n`;
    
    if (record?.status === 'Paid') {
        // Receipt Message
        message += `Payment Received with Thanks! ✅\n\n`;
        message += `Student: ${student.name}\n`;
        message += `Month: ${selectedMonth} ${selectedYear}\n`;
        message += `Amount: LKR ${record.amount}\n`;
        message += `Receipt No: ${record.paymentSlip?.receiptNo || 'N/A'}\n`;
        message += `Date: ${record.paidDate}\n\n`;
        message += `You can collect the printed receipt from the office.\n`;
        message += `Thank you,\nEduTrack Administration`;
    } else {
        // Reminder Message
        message += `This is a friendly reminder regarding tuition fees for ${student.name} (${student.classGrade}).\n\n`;
        if (isCurrentPending) {
            message += `*Current Due:* ${selectedMonth} ${selectedYear} - LKR ${currentAmount}\n`;
        }
        if (arrears.amount > 0) {
            message += `*Total Outstanding Arrears:* LKR ${arrears.amount} (${arrears.count} months pending)\n`;
        }
        message += `\nPlease kindly settle the payment at your earliest convenience.\n\nThank you,\nEduTrack Administration`;
    }
    
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const filteredStudents = students.filter(s => {
    const matchesClass = filterClass === 'All' || s.classGrade === filterClass;
    const record = getFeeRecord(s);
    const status = record ? record.status : 'Not Paid';
    const matchesStatus = statusFilter === 'All' || status === statusFilter;
    return matchesClass && matchesStatus;
  });

  // Summary
  const totalPaid = students.reduce((acc, s) => {
    const r = getFeeRecord(s);
    return r?.status === 'Paid' ? acc + r.amount : acc;
  }, 0);

  const totalPending = students.reduce((acc, s) => {
    const r = getFeeRecord(s);
    return (!r || r.status === 'Not Paid') ? acc + (r?.amount || s.monthlyFeeAmount) : acc;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-green-50 p-4 rounded-lg border border-green-100 flex items-center justify-between">
            <div>
                <p className="text-green-600 text-sm font-medium">Total Collected ({selectedMonth})</p>
                <h3 className="text-2xl font-bold text-green-700">LKR {totalPaid}</h3>
            </div>
            <div className="bg-green-200 p-2 rounded-full"><DollarSign className="text-green-700 h-6 w-6"/></div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex items-center justify-between">
            <div>
                <p className="text-yellow-600 text-sm font-medium">Pending Collection ({selectedMonth})</p>
                <h3 className="text-2xl font-bold text-yellow-700">LKR {totalPending}</h3>
            </div>
            <div className="bg-yellow-200 p-2 rounded-full"><DollarSign className="text-yellow-700 h-6 w-6"/></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Controls */}
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Year:</span>
                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="block rounded-md border-gray-300 shadow-sm border py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                    {[currentYear - 1, currentYear, currentYear + 1].map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>
            <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Month:</span>
                <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="block rounded-md border-gray-300 shadow-sm border py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                    {months.map(m => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </select>
            </div>
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="block rounded-md border-gray-300 shadow-sm border py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex bg-white rounded-md shadow-sm border border-gray-300">
             <button 
                onClick={() => setStatusFilter('All')}
                className={`px-4 py-2 text-sm font-medium rounded-l-md ${statusFilter === 'All' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
             >
                All
             </button>
             <button 
                onClick={() => setStatusFilter('Paid')}
                className={`px-4 py-2 text-sm font-medium border-l border-gray-300 ${statusFilter === 'Paid' ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:text-gray-700'}`}
             >
                Paid
             </button>
             <button 
                onClick={() => setStatusFilter('Not Paid')}
                className={`px-4 py-2 text-sm font-medium border-l border-gray-300 rounded-r-md ${statusFilter === 'Not Paid' ? 'bg-yellow-50 text-yellow-700' : 'text-gray-500 hover:text-gray-700'}`}
             >
                Not Paid
             </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arrears</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => {
                const record = getFeeRecord(student);
                const isPaid = record?.status === 'Paid';
                const amount = record ? record.amount : student.monthlyFeeAmount;
                const arrears = getArrears(student);
                
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        <div className="text-xs text-gray-500">ID: {student.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.classGrade}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {isPaid ? 'Paid' : 'Not Paid'}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                        {amount}
                        {isPaid && record?.paidDate && <div className="text-xs text-gray-400 font-normal">{record.paidDate}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {arrears.amount > 0 ? (
                            <span className="text-red-600 font-bold bg-red-50 px-2 py-1 rounded">
                                {arrears.amount} <span className="text-xs font-normal text-red-500">({arrears.count} mo)</span>
                            </span>
                        ) : (
                            <span className="text-green-500 text-xs flex items-center"><Check size={12} className="mr-1"/> Clear</span>
                        )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                            {isPaid && record && (
                                <button
                                    onClick={() => handlePrintReceipt(student, record)}
                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                                    title="Print Receipt"
                                >
                                    <Printer size={18} />
                                </button>
                            )}
                            
                            <button
                                onClick={() => sendWhatsAppReminder(student)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                                title={isPaid ? "Send Receipt via WhatsApp" : "Send Reminder"}
                            >
                                <MessageCircle size={18} />
                            </button>
                            
                            {!isReadOnly && (
                                <button
                                    onClick={() => openEditModal(student)}
                                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                                    title="Edit/Pay"
                                >
                                    <Edit2 size={18} />
                                </button>
                            )}
                        </div>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500">No records found for {selectedMonth} {selectedYear}.</td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editModalOpen && editData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-lg max-w-sm w-full animate-in zoom-in duration-200">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
                      <h3 className="font-semibold text-gray-800">Update Fee Details</h3>
                      <button onClick={() => setEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                          <X size={20}/>
                      </button>
                  </div>
                  <form onSubmit={saveEdit} className="p-6 space-y-4">
                      <div className="mb-2">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Student</p>
                        <p className="font-medium text-gray-800">{editData.studentName}</p>
                        <p className="text-xs text-gray-500">{selectedMonth} {selectedYear}</p>
                      </div>

                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                          <select
                              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                              value={editData.status}
                              onChange={(e) => setEditData({...editData, status: e.target.value as 'Paid' | 'Not Paid'})}
                          >
                              <option value="Not Paid">Not Paid</option>
                              <option value="Paid">Paid</option>
                          </select>
                      </div>

                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Amount (LKR)</label>
                          <input
                              type="number"
                              required
                              className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                              value={editData.amount}
                              onChange={(e) => setEditData({...editData, amount: Number(e.target.value)})}
                          />
                      </div>

                      {editData.status === 'Paid' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                            <input
                                type="date"
                                required
                                className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                value={editData.paidDate}
                                onChange={(e) => setEditData({...editData, paidDate: e.target.value})}
                            />
                        </div>
                      )}

                      <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
                          <button
                              type="button"
                              onClick={() => setEditModalOpen(false)}
                              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                          >
                              Cancel
                          </button>
                          <button
                              type="submit"
                              disabled={saving}
                              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 flex items-center gap-1 disabled:bg-indigo-400"
                          >
                              {saving ? <Loader2 className="animate-spin h-4 w-4"/> : <Check size={16}/>} 
                              Save Changes
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default FeesTab;
