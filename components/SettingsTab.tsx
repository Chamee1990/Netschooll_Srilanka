
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { createUser, getUsers, getStudents, deleteUser, updateUserPassword } from '../services/dataService';
import { Shield, UserPlus, LogOut, Book, CheckSquare, Square, Trash2, GraduationCap, Key, Loader2, X } from 'lucide-react';

interface SettingsTabProps {
  currentUser: User;
  onLogout: () => void;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ currentUser, onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  const [newUser, setNewUser] = useState<{
    username: string; 
    password: string; 
    role: UserRole;
    assignedClasses: string[];
    linkedStudentId?: string;
  }>({ username: '', password: '', role: 'viewer', assignedClasses: [] });
  
  const [error, setError] = useState('');
  const [studentOptions, setStudentOptions] = useState<{id: string, name: string, classGrade: string}[]>([]);

  // Password Change State
  const [passwordModal, setPasswordModal] = useState<{isOpen: boolean, username: string, newPass: string}>({
      isOpen: false, username: '', newPass: ''
  });
  const [changingPassLoading, setChangingPassLoading] = useState(false);

  const loadUsers = async () => {
      setLoadingUsers(true);
      const u = await getUsers();
      setUsers(u);
      setLoadingUsers(false);
  };

  const loadStudentOptions = async () => {
      const s = await getStudents();
      setStudentOptions(s.map(stu => ({id: stu.id, name: stu.name, classGrade: stu.classGrade})));
  }

  useEffect(() => {
      loadUsers();
      loadStudentOptions();
  }, []);

  const availableClasses = (Array.from(new Set(studentOptions.map(s => s.classGrade))) as string[]).sort();

  if (currentUser.role !== 'admin') {
    return (
      <div className="p-8 bg-white rounded-xl text-center">
        <p className="text-red-500">Access Denied. Admin privileges required.</p>
        <button onClick={onLogout} className="mt-4 text-indigo-600 underline">Logout</button>
      </div>
    );
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) {
      setError('Please fill all fields');
      return;
    }
    if (newUser.role === 'student' && !newUser.linkedStudentId) {
        setError('Please select a student to link this account to.');
        return;
    }

    try {
      await createUser(newUser);
      await loadUsers();
      setNewUser({ username: '', password: '', role: 'viewer', assignedClasses: [], linkedStudentId: '' });
      setError('');
      alert('User created successfully');
    } catch (err: any) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
    }
  };

  const handleDeleteUser = async (username: string) => {
    if (window.confirm(`Are you sure you want to delete user '${username}'?`)) {
      await deleteUser(username);
      loadUsers();
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!passwordModal.newPass) return;
      
      setChangingPassLoading(true);
      try {
          await updateUserPassword(passwordModal.username, passwordModal.newPass);
          alert(`Password updated for ${passwordModal.username}`);
          setPasswordModal({isOpen: false, username: '', newPass: ''});
      } catch (e: any) {
          const message = e instanceof Error ? e.message : 'Unknown error';
          alert("Error updating password: " + message);
      } finally {
          setChangingPassLoading(false);
      }
  };

  const toggleClassAssignment = (className: string) => {
    setNewUser(prev => {
      if (prev.assignedClasses.includes(className)) {
        return { ...prev, assignedClasses: prev.assignedClasses.filter(c => c !== className) };
      } else {
        return { ...prev, assignedClasses: [...prev.assignedClasses, className] };
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Create User Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg">
                <UserPlus className="text-indigo-600 h-6 w-6"/>
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-800">User Management</h3>
                <p className="text-sm text-gray-500">Create accounts for Staff or Students</p>
            </div>
        </div>

        <form onSubmit={handleCreateUser} className="max-w-xl space-y-4">
            {error && <p className="text-sm text-red-600">{error}</p>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input 
                      type="text" 
                      value={newUser.username}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({...newUser, username: e.target.value})}
                      className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input 
                      type="password" 
                      value={newUser.password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({...newUser, password: e.target.value})}
                      className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
              </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                    value={newUser.role}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewUser({...newUser, role: e.target.value as UserRole})}
                    className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                    <option value="viewer">Viewer (Teacher/Staff - Restricted Access)</option>
                    <option value="student">Student (Personal Profile Only)</option>
                    <option value="admin">Admin (Full Access)</option>
                </select>
            </div>

            {/* Class Assignment Section (Only for Viewers) */}
            {newUser.role === 'viewer' && (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Book size={16}/> Assign Accessible Classes
                </label>
                <p className="text-xs text-gray-500 mb-3">Select the classes this viewer is allowed to see.</p>
                
                {availableClasses.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No classes found in student database yet.</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableClasses.map(cls => {
                      const isSelected = newUser.assignedClasses.includes(cls);
                      return (
                        <button
                          type="button"
                          key={cls}
                          onClick={() => toggleClassAssignment(cls)}
                          className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors border ${
                            isSelected 
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {isSelected ? <CheckSquare size={16}/> : <Square size={16}/>}
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Student Linking Section (Only for Students) */}
            {newUser.role === 'student' && (
               <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <GraduationCap size={16}/> Link to Student Record
                  </label>
                  <p className="text-xs text-gray-500 mb-3">Select the student profile this login belongs to.</p>
                  
                  <select
                      value={newUser.linkedStudentId || ''}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewUser({...newUser, linkedStudentId: e.target.value})}
                      className="w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                      <option value="">-- Select Student --</option>
                      {studentOptions.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.id}) - {s.classGrade}</option>
                      ))}
                  </select>
               </div>
            )}

            <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
                Create User
            </button>
        </form>
      </div>

      {/* Existing Users List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 flex justify-between items-center">
              <span>System Users</span>
              {loadingUsers && <Loader2 className="animate-spin h-4 w-4 text-indigo-600"/>}
          </div>
          <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                  <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Access Details</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((u, i) => (
                      <tr key={i}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{u.username}</td>
                          <td className="px-6 py-4 text-sm text-gray-500 capitalize flex items-center gap-2">
                              {u.role === 'admin' ? <Shield size={14} className="text-indigo-600"/> : 
                               u.role === 'student' ? <GraduationCap size={14} className="text-green-600"/> :
                               <UserPlus size={14} className="text-gray-400"/>
                              }
                              {u.role}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                              {u.role === 'admin' ? (
                                <span className="text-gray-400 italic">All Access</span>
                              ) : u.role === 'student' ? (
                                u.linkedStudentId ? (
                                    <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs border border-green-200">
                                        Linked to: {u.linkedStudentId}
                                    </span>
                                ) : <span className="text-red-500 text-xs">Not Linked</span>
                              ) : (
                                u.assignedClasses && u.assignedClasses.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {u.assignedClasses.map(cls => (
                                      <span key={cls} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full border border-gray-200">
                                        {cls}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-red-400 text-xs">No Access Assigned</span>
                                )
                              )}
                          </td>
                          <td className="px-6 py-4 text-right">
                             <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setPasswordModal({isOpen: true, username: u.username, newPass: ''})}
                                    className="text-gray-400 hover:text-indigo-600 p-2 hover:bg-indigo-50 rounded-full transition-colors"
                                    title="Change Password"
                                >
                                    <Key size={18}/>
                                </button>
                                {u.username !== currentUser.username && (
                                <button 
                                    onClick={() => handleDeleteUser(u.username)}
                                    className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                                    title="Delete User"
                                >
                                    <Trash2 size={18}/>
                                </button>
                                )}
                             </div>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
      
      <div className="flex justify-end">
          <button 
            onClick={onLogout} 
            className="flex items-center gap-2 text-red-600 hover:text-red-700 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
              <LogOut size={18} /> Sign Out
          </button>
      </div>

        {/* Change Password Modal */}
        {passwordModal.isOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-lg max-w-sm w-full p-6 animate-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800">Change Password</h3>
                        <button onClick={() => setPasswordModal({...passwordModal, isOpen: false})}><X size={20} className="text-gray-400"/></button>
                    </div>
                    <form onSubmit={handleChangePassword}>
                        <p className="text-sm text-gray-600 mb-4">Changing password for user: <strong className="text-gray-900">{passwordModal.username}</strong></p>
                        <input
                            type="text" 
                            placeholder="New Password"
                            className="w-full rounded-md border-gray-300 shadow-sm border p-2 mb-4 focus:ring-indigo-500 focus:border-indigo-500"
                            value={passwordModal.newPass}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordModal({...passwordModal, newPass: e.target.value})}
                            autoFocus
                        />
                        <button 
                            type="submit" 
                            disabled={changingPassLoading}
                            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 flex justify-center items-center gap-2 disabled:bg-indigo-400"
                        >
                            {changingPassLoading && <Loader2 className="animate-spin h-4 w-4"/>}
                            Update Password
                        </button>
                    </form>
                </div>
            </div>
        )}

    </div>
  );
};

export default SettingsTab;
