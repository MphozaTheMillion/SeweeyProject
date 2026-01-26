// This file mocks a user database and authentication logic.
// It uses localStorage to persist data across page reloads in the browser.

export type User = Student | Administrator;

export interface Student {
  type: 'student';
  id: string;
  name: string;
  studentNumber: string;
  email: string;
  courseName: string;
  courseCode: string;
  campusName: string;
  yearOfStudy: 'First Year' | 'Second Year' | 'Third Year' | 'Fourth Year';
  passwordHash?: string; // Optional until student activates account
  photoUrl?: string;
  cardCreatedAt?: string;
  lastLogin?: string;
  status: 'Pending' | 'Active' | 'Suspended' | 'Revoked';
  activationToken: string | null;
  administratorId: string;
}

export interface Administrator {
  type: 'administrator';
  id: string;
  fullName: string;
  email: string;
  workId: string;
  department: string;
  campusName: string;
  passwordHash: string;
  photoUrl?: string;
  lastLogin?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  studentId: string;
  studentName: string;
  type: 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'VIEW_CARD_SUCCESS' | 'VIEW_CARD_FAILURE' | 'CARD_CREATION_SUCCESS' | 'CARD_CREATION_FAILURE';
  message: string;
  administratorId: string;
}


// --- Mock Database with localStorage persistence ---

const DB_USERS_KEY = 'unicard-mock-users-v5';
const DB_LOGS_KEY = 'unicard-mock-activity-logs-v5';

const initialUsers: User[] = [
  {
    type: 'administrator',
    id: 'adm-1',
    fullName: 'Admin User',
    email: 'admin@example.edu',
    workId: 'ADMIN01',
    department: 'Administration',
    campusName: 'Main Campus',
    passwordHash: 'password123',
    photoUrl: 'https://picsum.photos/seed/admin-avatar/400/400',
    lastLogin: '2026-01-23T05:44:00Z',
  },
];

const initialActivityLogs: ActivityLog[] = [];

// Helper functions to interact with localStorage as a single source of truth
function getUsersFromStorage(): User[] {
    if (typeof window === 'undefined') return JSON.parse(JSON.stringify(initialUsers));
    try {
        const stored = localStorage.getItem(DB_USERS_KEY);
        // On first load, if the key doesn't exist, initialize it.
        if (!stored) {
            localStorage.setItem(DB_USERS_KEY, JSON.stringify(initialUsers));
            return initialUsers;
        }
        return JSON.parse(stored);
    } catch {
        return JSON.parse(JSON.stringify(initialUsers));
    }
}

function getLogsFromStorage(): ActivityLog[] {
    if (typeof window === 'undefined') return JSON.parse(JSON.stringify(initialActivityLogs));
    try {
        const stored = localStorage.getItem(DB_LOGS_KEY);
        if (!stored) {
            localStorage.setItem(DB_LOGS_KEY, JSON.stringify(initialActivityLogs));
            return initialActivityLogs;
        }
        return JSON.parse(stored);
    } catch {
        return JSON.parse(JSON.stringify(initialActivityLogs));
    }
}

function persistUsers(users: User[]) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(DB_USERS_KEY, JSON.stringify(users, null, 2));
    }
}

function persistLogs(logs: ActivityLog[]) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(DB_LOGS_KEY, JSON.stringify(logs, null, 2));
    }
}


// --- Admin Functions ---

export async function addStudent(
  studentData: Omit<Student, 'id' | 'status' | 'activationToken' | 'type' | 'administratorId'>,
  administratorId: string
): Promise<Student> {
  await new Promise(resolve => setTimeout(resolve, 500));
  const users = getUsersFromStorage();
  if (users.some(u => u.email === studentData.email)) {
    throw new Error('A user with this email already exists.');
  }
  const newStudent: Student = {
    ...studentData,
    id: `std-${Math.random().toString(36).substr(2, 9)}`,
    type: 'student',
    status: 'Pending',
    activationToken: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    administratorId,
  };
  users.push(newStudent);
  persistUsers(users);
  
  console.log(`
    --- 📧 SIMULATED EMAIL 📧 ---
    To: ${newStudent.email}
    Subject: Activate Your Unicard Account

    Hello ${newStudent.name},

    Welcome to Unicard! Please activate your account by visiting the link below.
    In this prototype, you can click the link that appears in the success message after adding a student.
    
    Activation Link: /auth/activate?token=${newStudent.activationToken}
    -----------------------------
  `);

  return newStudent;
}

export async function addAdministrator(
  adminData: {
    fullName: string;
    email: string;
    workId: string;
    department: string;
    campusName: string;
    password: string;
  }
): Promise<Administrator> {
  await new Promise(resolve => setTimeout(resolve, 500));
  const users = getUsersFromStorage();
  if (users.some(u => u.email === adminData.email && u.type === 'administrator')) {
    throw new Error('An administrator with this email already exists.');
  }
  const newAdmin: Administrator = {
    id: `adm-${Math.random().toString(36).substr(2, 9)}`,
    type: 'administrator',
    fullName: adminData.fullName,
    email: adminData.email,
    workId: adminData.workId,
    department: adminData.department,
    campusName: adminData.campusName,
    passwordHash: adminData.password, // In a real app, hash this!
    photoUrl: `https://picsum.photos/seed/${adminData.workId}/400/400`,
  };
  users.push(newAdmin);
  persistUsers(users);
  return newAdmin;
}

export async function suspendStudent(studentId: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');
    
    (users[userIndex] as Student).status = 'Suspended';
    persistUsers(users);
    return users[userIndex];
}

export async function revokeStudent(studentId: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');

    (users[userIndex] as Student).status = 'Revoked';
    persistUsers(users);
    return users[userIndex];
}

export async function deleteStudent(studentId: string): Promise<{ success: boolean }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.id === studentId && u.type === 'student');
    if (userIndex === -1) {
        throw new Error('Student not found.');
    }
    
    users.splice(userIndex, 1);
    persistUsers(users);
    return { success: true };
}

export async function reactivateStudent(studentId: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');
    
    (users[userIndex] as Student).status = 'Active';
    persistUsers(users);
    return users[userIndex];
}


// --- Student Functions ---

export async function updateStudentData(studentId: string, dataToUpdate: Partial<Student>): Promise<Student> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.id === studentId && u.type === 'student');

    if (userIndex === -1) {
        throw new Error('Student not found.');
    }

    const updatedStudent = { ...users[userIndex], ...dataToUpdate } as Student;
    users[userIndex] = updatedStudent;
    persistUsers(users);
    
    // Also update current user in session storage if they are the one being edited
    if (typeof window !== 'undefined') {
        try {
            const sessionUser = JSON.parse(localStorage.getItem('campus-user') || '{}');
            if (sessionUser && sessionUser.id === studentId) {
                const newSessionUser = { ...sessionUser, ...dataToUpdate };
                localStorage.setItem('campus-user', JSON.stringify(newSessionUser));
            }
        } catch (error) {
            console.error("Failed to update session user", error);
        }
    }
    
    return updatedStudent;
}

export async function activateStudent(token: string): Promise<Student> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsersFromStorage();
    const userIndex = users.findIndex(u => u.type === 'student' && u.activationToken === token);
    
    if (userIndex === -1) {
        throw new Error("Invalid or expired activation token.");
    }

    const student = users[userIndex] as Student;
    student.status = 'Active';
    student.activationToken = null;
    student.lastLogin = new Date().toISOString();

    users[userIndex] = student;
    persistUsers(users);
    return student;
}

// --- Activity Log Functions ---

async function logActivity(
    administratorId: string,
    student: { id: string, name: string },
    type: ActivityLog['type'],
    message: string
) {
    await new Promise(resolve => setTimeout(resolve, 50));
    const activityLogs = getLogsFromStorage();
    const newLog: ActivityLog = {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString(),
        studentId: student.id,
        studentName: student.name,
        type,
        message,
        administratorId
    };
    activityLogs.unshift(newLog);
    persistLogs(activityLogs);
}

export async function logCardViewEvent(studentId: string, success: boolean, reason: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const student = await getStudentById(studentId);

    if (!student) return;

    await logActivity(
        student.administratorId,
        { id: student.id, name: student.name },
        success ? 'VIEW_CARD_SUCCESS' : 'VIEW_CARD_FAILURE',
        reason
    );
}

export async function logCardCreationEvent(studentId: string, success: boolean, reason: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const student = await getStudentById(studentId);

    if (!student) return;

    await logActivity(
        student.administratorId,
        { id: student.id, name: student.name },
        success ? 'CARD_CREATION_SUCCESS' : 'CARD_CREATION_FAILURE',
        reason
    );
}

export async function getActivitiesByAdminId(adminId: string): Promise<ActivityLog[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const activityLogs = getLogsFromStorage();
    return activityLogs.filter(log => log.administratorId === adminId);
}

// --- General Auth ---

export async function loginUser(
  email: string,
  password: string,
  loginType: 'student' | 'administrator'
): Promise<User | null> {
  await new Promise(resolve => setTimeout(resolve, 500));
  const users = getUsersFromStorage();
  
  const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.type === loginType
  );

  if (!user) {
    if (loginType === 'student') {
        throw new Error("Student is not registered.");
    } else {
        throw new Error("Administrator account not found. Please register first.");
    }
  }

  // Handle student login (passwordless)
  if (loginType === 'student') {
    const studentUser = user as Student;
    
    if (studentUser.status === 'Suspended' || studentUser.status === 'Revoked') {
      const message = `Login attempt failed: account is ${studentUser.status}.`;
      await logActivity(studentUser.administratorId, studentUser, 'LOGIN_FAILURE', message);
      throw new Error(`Your account is currently ${studentUser.status}. Please contact an administrator.`);
    }

    if (studentUser.status === 'Pending') {
      const message = `Login attempt failed: account is not activated.`;
      await logActivity(studentUser.administratorId, studentUser, 'LOGIN_FAILURE', message);
      throw new Error(`Your account is not yet activated. Please check your email for an activation link.`);
    }
    
    if (studentUser.status !== 'Active') {
        const message = `Login attempt failed: account status is ${studentUser.status}.`;
        await logActivity(studentUser.administratorId, studentUser, 'LOGIN_FAILURE', message);
        throw new Error(`Login failed. Account status: ${studentUser.status}.`);
    }

    await logActivity(studentUser.administratorId, studentUser, 'LOGIN_SUCCESS', 'Login successful.');

  } else { // Administrator login
    const adminUser = user as Administrator;
    if (adminUser.passwordHash !== password) {
      return null;
    }
  }
  
  const updatedUser = { ...user, lastLogin: new Date().toISOString() };
  const userIndex = users.findIndex(u => u.id === user.id);
  if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      persistUsers(users);
  }
  return updatedUser;
}

export async function getStudentByToken(token: string): Promise<Student | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const users = getUsersFromStorage();
    const user = users.find(u => u.type === 'student' && u.activationToken === token);
    return (user as Student) || null;
}

export async function getStudentById(studentId: string): Promise<Student | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const users = getUsersFromStorage();
    const user = users.find(u => u.id === studentId && u.type === 'student');
    return (user as Student) || null;
}


// Mock get all users for admin
export async function getStudentsByAdminId(adminId: string): Promise<Student[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const users = getUsersFromStorage();
    return users.filter(u => u.type === 'student' && u.administratorId === adminId) as Student[];
}
