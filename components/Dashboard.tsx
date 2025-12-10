import React from 'react';
import { Users, DollarSign, BookOpen, Clock } from 'lucide-react';
import { Student } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  students: Student[];
}

const Dashboard: React.FC<DashboardProps> = ({ students }) => {
  const today = new Date().toISOString().split('T')[0];
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  const currentYear = new Date().getFullYear();

  const totalStudents = students.length;
  
  const presentToday = students.filter(s => 
    s.attendance.some(a => a.date === today && a.status === 'Present')
  ).length;

  // Global pending fees calculation (count all 'Not Paid' status)
  const totalPendingRecords = students.reduce((acc, student) => {
    return acc + student.fees.filter(f => f.status === 'Not Paid').length;
  }, 0);

  const pendingTutesCount = students.reduce((acc, student) => {
    // Count tutes assigned to student that are not issued
    return acc + student.tutes.filter(t => !t.issued).length;
  }, 0);

  // Prepare chart data (Last 5 days attendance)
  const chartData = [];
  for (let i = 4; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const presentCount = students.filter(s => 
      s.attendance.some(a => a.date === dateStr && a.status === 'Present')
    ).length;
    
    chartData.push({
      name: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }),
      present: presentCount,
    });
  }

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={totalStudents} 
          icon={Users} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Attendance Today" 
          value={presentToday} 
          icon={Clock} 
          color="bg-green-500" 
        />
        <StatCard 
          title="Total Unpaid Months" 
          value={totalPendingRecords} 
          icon={DollarSign} 
          color="bg-yellow-500" 
        />
        <StatCard 
          title="Tutes Pending Issue" 
          value={pendingTutesCount} 
          icon={BookOpen} 
          color="bg-red-500" 
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Attendance Trends (Last 5 Days)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: '#f3f4f6'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="present" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;