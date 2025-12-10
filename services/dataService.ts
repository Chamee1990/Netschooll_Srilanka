
import { Student, TuteDefinition, AttendanceRecord, FeeRecord, TuteRecord, User, UserRole } from '../types';
import { supabase } from '../lib/supabaseClient';

// --- Helper: Map DB snake_case to App camelCase ---

const mapStudentFromDB = (dbStudent: any): Student => {
  return {
    id: dbStudent.id,
    name: dbStudent.name,
    nic: dbStudent.nic,
    classGrade: dbStudent.class_grade,
    guardianName: dbStudent.guardian_name,
    phone: dbStudent.phone,
    whatsapp: dbStudent.whatsapp,
    address: dbStudent.address,
    admissionDate: dbStudent.admission_date,
    monthlyFeeAmount: dbStudent.monthly_fee_amount,
    createdAt: dbStudent.created_at,
    // Relationships (arrays)
    attendance: (dbStudent.attendance || []).map((a: any) => ({
      date: a.date,
      status: a.status
    })),
    fees: (dbStudent.fees || []).map((f: any) => ({
      month: f.month,
      year: f.year,
      status: f.status,
      amount: f.amount,
      paidDate: f.paid_date,
      paymentSlip: f.payment_slip
    })),
    tutes: (dbStudent.tutes || []).map((t: any) => ({
      tuteId: t.tute_id,
      title: t.title,
      issued: t.issued,
      issuedDate: t.issued_date
    }))
  };
};

// --- User / Auth Services ---

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single();

  if (error || !data) return null;

  return {
    username: data.username,
    role: data.role as UserRole,
    assignedClasses: data.assigned_classes || [],
    linkedStudentId: data.linked_student_id
  };
};

export const getUsers = async (): Promise<User[]> => {
  const { data } = await supabase.from('users').select('*');
  return (data || []).map((u: any) => ({
    username: u.username,
    role: u.role as UserRole,
    assignedClasses: u.assigned_classes || [],
    linkedStudentId: u.linked_student_id
  }));
};

export const createUser = async (user: User): Promise<void> => {
  const { error } = await supabase.from('users').insert({
    username: user.username,
    password: user.password, // Stored as plain text per previous code requirements (should be hashed in prod)
    role: user.role,
    assigned_classes: user.assignedClasses,
    linked_student_id: user.linkedStudentId
  });
  if (error) throw new Error(error.message);
};

export const deleteUser = async (username: string): Promise<void> => {
  await supabase.from('users').delete().eq('username', username);
};

export const updateUserPassword = async (username: string, newPassword: string): Promise<void> => {
    const { error } = await supabase
        .from('users')
        .update({ password: newPassword })
        .eq('username', username);
    if (error) throw new Error(error.message);
}

// --- Student Services ---

export const getStudents = async (): Promise<Student[]> => {
  const { data, error } = await supabase
    .from('students')
    .select(`
      *,
      attendance (date, status),
      fees (month, year, status, amount, paid_date, payment_slip),
      tutes (tute_id, title, issued, issued_date)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching students:", error);
    return [];
  }

  return (data || []).map(mapStudentFromDB);
};

export const registerStudent = async (data: Omit<Student, 'id' | 'fees' | 'attendance' | 'tutes' | 'createdAt'>): Promise<Student | null> => {
  // 1. Get next ID (simple auto-increment logic based on count)
  const { count } = await supabase.from('students').select('*', { count: 'exact', head: true });
  const newId = `S${((count || 0) + 1).toString().padStart(3, '0')}`;
  
  // 2. Insert Student
  const { data: studentData, error } = await supabase.from('students').insert({
    id: newId,
    name: data.name,
    nic: data.nic,
    class_grade: data.classGrade,
    guardian_name: data.guardianName,
    phone: data.phone,
    whatsapp: data.whatsapp,
    address: data.address,
    admission_date: data.admissionDate,
    monthly_fee_amount: data.monthlyFeeAmount
  }).select().single();

  if (error) throw new Error(error.message);

  // 3. Generate 12 months fees
  const currentYear = new Date().getFullYear();
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const feeInserts = months.map(month => ({
    student_id: newId,
    month,
    year: currentYear,
    status: 'Not Paid',
    amount: data.monthlyFeeAmount
  }));

  await supabase.from('fees').insert(feeInserts);

  // Return formatted student (re-fetch not strictly needed if we assume empty relations)
  return {
      ...data,
      id: newId,
      attendance: [],
      fees: feeInserts.map(f => ({...f, status: 'Not Paid'} as FeeRecord)),
      tutes: [],
      createdAt: new Date().toISOString()
  };
};

export const markAttendance = async (studentId: string, date: string, status: 'Present' | 'Absent'): Promise<void> => {
  // Check if exists
  const { data } = await supabase.from('attendance')
    .select('id')
    .eq('student_id', studentId)
    .eq('date', date)
    .single();

  if (data) {
    await supabase.from('attendance').update({ status }).eq('id', data.id);
  } else {
    await supabase.from('attendance').insert({ student_id: studentId, date, status });
  }
};

export const updateFeeStatus = async (studentId: string, month: string, year: number, status: 'Paid' | 'Not Paid', amount: number, paidDate?: string): Promise<void> => {
  
  let paymentSlip = null;
  if (status === 'Paid') {
      paymentSlip = {
        receiptNo: `RCPT-${Date.now()}`,
        generatedAt: new Date().toISOString()
      };
  }

  // Find fee record ID first (or we can match on composite keys if policy allows, but select-update is safer here)
  const { data } = await supabase.from('fees')
    .select('id')
    .eq('student_id', studentId)
    .eq('month', month)
    .eq('year', year)
    .single();

  if (data) {
    await supabase.from('fees').update({
        status,
        amount,
        paid_date: status === 'Paid' ? (paidDate || new Date().toISOString().split('T')[0]) : null,
        payment_slip: status === 'Paid' ? paymentSlip : null
    }).eq('id', data.id);
  } else {
      // Should exist from registration, but handle creation just in case
      await supabase.from('fees').insert({
          student_id: studentId,
          month,
          year,
          status,
          amount,
          paid_date: status === 'Paid' ? (paidDate || new Date().toISOString().split('T')[0]) : null,
          payment_slip: paymentSlip
      });
  }
};

// --- Tute Services ---

export const getTuteDefinitions = async (): Promise<TuteDefinition[]> => {
  const { data } = await supabase.from('tute_definitions').select('*');
  return (data || []).map((t: any) => ({
    id: t.id,
    title: t.title,
    classGrade: t.class_grade,
    createdDate: t.created_date
  }));
};

export const createTuteDefinition = async (title: string, classGrade: string): Promise<TuteDefinition> => {
    const { data, error } = await supabase.from('tute_definitions').insert({
        title,
        class_grade: classGrade,
        created_date: new Date().toISOString().split('T')[0]
    }).select().single();
    
    if (error) throw error;

    return {
        id: data.id,
        title: data.title,
        classGrade: data.class_grade,
        createdDate: data.created_date
    };
}

export const updateTuteStatus = async (studentId: string, tuteId: string, title: string, issued: boolean): Promise<void> => {
    // Upsert logic for tutes assigned to student
    const { data } = await supabase.from('tutes')
        .select('id')
        .eq('student_id', studentId)
        .eq('tute_id', tuteId) // Note: tute_id here refers to definition ID
        .single();

    if (data) {
        await supabase.from('tutes').update({
            issued,
            issued_date: issued ? new Date().toISOString().split('T')[0] : null
        }).eq('id', data.id);
    } else {
        await supabase.from('tutes').insert({
            student_id: studentId,
            tute_id: tuteId, // definition ID
            title, // cache title
            issued,
            issued_date: issued ? new Date().toISOString().split('T')[0] : null
        });
    }
};
