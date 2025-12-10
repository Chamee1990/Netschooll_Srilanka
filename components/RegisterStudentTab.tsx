
import React, { useState } from 'react';
import { registerStudent } from '../services/dataService';
import { UserRole } from '../types';
import { Save, UserPlus, Loader2 } from 'lucide-react';

interface RegisterStudentTabProps {
  onSuccess: () => void;
  userRole: UserRole;
}

const RegisterStudentTab: React.FC<RegisterStudentTabProps> = ({ onSuccess, userRole }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    nic: '',
    classGrade: '',
    guardianName: '',
    phone: '',
    whatsapp: '',
    address: '',
    admissionDate: new Date().toISOString().split('T')[0],
    monthlyFeeAmount: 2500
  });

  if (userRole !== 'admin') {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-xl border border-gray-200">
        <p className="text-gray-500">You do not have permission to register students.</p>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'monthlyFeeAmount' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        await registerStudent(formData);
        // Reset form
        setFormData({
            name: '',
            nic: '',
            classGrade: '',
            guardianName: '',
            phone: '',
            whatsapp: '',
            address: '',
            admissionDate: new Date().toISOString().split('T')[0],
            monthlyFeeAmount: 2500
        });
        alert("Student registered successfully! 12-month fee schedule generated.");
        onSuccess();
    } catch (e: any) {
        alert("Error registering student: " + e.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden max-w-4xl mx-auto">
      <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
        <UserPlus className="text-indigo-600 h-6 w-6" />
        <h2 className="text-lg font-bold text-gray-800">New Student Registration</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Personal Details */}
        <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">Personal Information</h3>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Student Name *</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">NIC (Optional)</label>
          <input
            type="text"
            name="nic"
            value={formData.nic}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class / Grade *</label>
            <select
                name="classGrade"
                required
                value={formData.classGrade}
                onChange={handleChange}
                className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
                <option value="">Select Class</option>
                <option value="Grade 6">Grade 6</option>
                <option value="Grade 7">Grade 7</option>
                <option value="Grade 8">Grade 8</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 11">Grade 11</option>
                <option value="A/L Physics">A/L Physics</option>
                <option value="A/L Chemistry">A/L Chemistry</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Admission</label>
            <input
                type="date"
                name="admissionDate"
                required
                value={formData.admissionDate}
                onChange={handleChange}
                className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
        </div>

        {/* Contact Details */}
        <div className="md:col-span-2 mt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">Contact Information</h3>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Guardian Name *</label>
          <input
            type="text"
            name="guardianName"
            required
            value={formData.guardianName}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
          <input
            type="tel"
            name="phone"
            required
            value={formData.phone}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
          <input
            type="tel"
            name="whatsapp"
            value={formData.whatsapp}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Residential Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Financial */}
        <div className="md:col-span-2 mt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">Fees & Config</h3>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Fee Amount (LKR) *</label>
            <input
                type="number"
                name="monthlyFeeAmount"
                required
                min="0"
                value={formData.monthlyFeeAmount}
                onChange={handleChange}
                className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
        </div>

        <div className="md:col-span-2 mt-6 flex justify-end">
            <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium shadow-md disabled:bg-indigo-400"
            >
                {loading ? <Loader2 className="animate-spin h-5 w-5"/> : <Save className="h-5 w-5" />}
                {loading ? 'Saving...' : 'Register Student'}
            </button>
        </div>

      </form>
    </div>
  );
};

export default RegisterStudentTab;
