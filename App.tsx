
import React, { useState, useEffect, useMemo } from 'react';
import { getStudents } from './services/dataService';
import { Student, TabView, User } from './types';
import Dashboard from './components/Dashboard';
import AttendanceTab from './components/AttendanceTab';
import FeesTab from './components/FeesTab';
import TutesTab from './components/TutesTab';
import Login from './components/Login';
import RegisterStudentTab from './components/RegisterStudentTab';
import StudentListTab from './components/StudentListTab';
import SettingsTab from './components/SettingsTab';
import StudentPortal from './components/StudentPortal';

import { LayoutDashboard, CalendarCheck, DollarSign, BookOpen, GraduationCap, UserPlus, Users, Settings, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabView>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    setLoading(true);
    const data = await getStudents();
    setStudents(data);
    setLoading(false);
  };

  useEffect(() => {
    // 1. Check for persisted session
    const savedUser = localStorage.getItem('edutrack_current_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        if (user.role !== 'student') {
             refreshData(); // Only fetch all data if admin/viewer
        } else {
             setLoading(false);
        }
      } catch (e) {
        console.error("Failed to parse saved user session");
        localStorage.removeItem('edutrack_current_user');
        setLoading(false);
      }
    } else {
        setLoading(false);
    }
  }, []);

  const handleLogin = (user: User) => {
    localStorage.setItem('edutrack_current_user', JSON.stringify(user));
    setCurrentUser(user);
    if (user.role !== 'student') {
        refreshData();
    }
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('edutrack_current_user');
    setCurrentUser(null);
  };

  // Compute visible students based on Role and Assigned Classes
  const visibleStudents = useMemo(() => {
    if (!currentUser) return [];
    
    if (currentUser.role === 'admin') {
      return students;
    }
    
    // For viewers, filter by assignedClasses
    if (currentUser.role === 'viewer') {
      const allowed = currentUser.assignedClasses || [];
      return students.filter(s => allowed.includes(s.classGrade));
    }
    
    return [];
  }, [students, currentUser]);

  // Nav configuration based on Role
  const getNavItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'students', label: 'Students List', icon: Users },
      { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
      { id: 'fees', label: 'Class Fees', icon: DollarSign },
      { id: 'tutes', label: 'Tute Issue', icon: BookOpen },
    ];

    if (currentUser?.role === 'admin') {
      baseItems.splice(1, 0, { id: 'register', label: 'Register Student', icon: UserPlus });
      baseItems.push({ id: 'settings', label: 'Settings', icon: Settings });
    }
    
    return baseItems;
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // --- STUDENT VIEW ROUTING ---
  if (currentUser.role === 'student') {
      return <StudentPortal currentUser={currentUser} onLogout={handleLogout} />;
  }

  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500">Connecting to Database...</p>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 shadow-sm z-10 flex flex-col">
        <div className="p-6 flex items-center space-x-3 border-b border-gray-100">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <GraduationCap className="text-white h-6 w-6" />
          </div>
          <span className="text-xl font-bold text-gray-800">EduTrack</span>
        </div>
        
        <nav className="p-4 space-y-1 flex-1">
          {getNavItems().map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabView)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-indigo-50 text-indigo-700 font-medium shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-gray-100">
             <div className="flex items-center gap-3 px-4 py-3">
                <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold uppercase">
                    {currentUser.username[0]}
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-gray-900 truncate">{currentUser.username}</p>
                    <div className="flex items-center gap-1">
                      <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
                      {currentUser.role === 'viewer' && (
                        <span className="text-[10px] bg-gray-100 px-1 rounded text-gray-600 border border-gray-200">
                          {currentUser.assignedClasses?.length || 0} Classes
                        </span>
                      )}
                    </div>
                </div>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-500">
                    <LogOut size={18} />
                </button>
             </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen">
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20 px-6 py-4 flex justify-between items-center">
             <h1 className="text-2xl font-bold text-gray-800 capitalize">{activeTab.replace(/([A-Z])/g, ' $1').trim()}</h1>
             <div className="flex items-center gap-2">
                 <span className="text-sm text-gray-500">Academic Year {new Date().getFullYear()}</span>
             </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto animate-in fade-in duration-300">
          {activeTab === 'dashboard' && <Dashboard students={visibleStudents} />}
          {activeTab === 'register' && <RegisterStudentTab onSuccess={refreshData} userRole={currentUser.role} />}
          {activeTab === 'students' && <StudentListTab students={visibleStudents} />}
          {activeTab === 'attendance' && <AttendanceTab students={visibleStudents} onUpdate={refreshData} userRole={currentUser.role} />}
          {activeTab === 'fees' && <FeesTab students={visibleStudents} onUpdate={refreshData} userRole={currentUser.role} />}
          {activeTab === 'tutes' && <TutesTab students={visibleStudents} onUpdate={refreshData} userRole={currentUser.role} />}
          {activeTab === 'settings' && <SettingsTab currentUser={currentUser} onLogout={handleLogout} />}
        </div>
      </main>
    </div>
  );
};

export default App;
