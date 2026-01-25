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
  type: 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'VIEW_CARD_SUCCESS' | 'VIEW_CARD_FAILURE';
  message: string;
  administratorId: string;
}


// --- Mock Database with localStorage persistence ---

const DB_USERS_KEY = 'unicard-mock-users';
const DB_LOGS_KEY = 'unicard-mock-activity-logs';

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
  {
    type: 'student',
    id: 'std-1',
    name: 'Jane Doe',
    studentNumber: '20240001',
    email: 'student@example.edu',
    courseName: 'Diploma in Computer Science',
    courseCode: 'DPCS20',
    campusName: 'Main Campus',
    yearOfStudy: 'Third Year',
    passwordHash: 'password123',
    photoUrl: 'https://picsum.photos/seed/user-avatar/400/400',
    status: 'Active',
    activationToken: null,
    lastLogin: '2026-01-23T04:36:00Z',
    administratorId: 'adm-1',
  },
  {
    type: 'student',
    id: 'std-2',
    name: 'John Smith',
    studentNumber: '20230002',
    email: 'john.smith@example.edu',
    courseName: 'Diploma in Marketing',
    courseCode: 'DPMA19',
    campusName: 'Arcadia Campus',
    yearOfStudy: 'Second Year',
    passwordHash: undefined,
    status: 'Pending',
    activationToken: 'dummy-token-12345',
    lastLogin: undefined,
    administratorId: 'adm-1',
  },
   {
    type: 'student',
    id: 'std-3',
    name: 'Mpho Mphaphudi',
    studentNumber: '222655137',
    email: '222655137@tut4life.ac.za',
    courseName: 'Diploma in Administrative Information Management',
    courseCode: 'DPAI19',
    campusName: 'Arcadia Campus',
    yearOfStudy: 'Fourth Year',
    passwordHash: 'password123',
    photoUrl: "https://picsum.photos/seed/student-avatar2/400/400",
    status: 'Suspended',
    activationToken: null,
    lastLogin: '2026-01-20T11:00:00Z',
    administratorId: 'adm-1',
  },
];

const initialActivityLogs: ActivityLog[] = [
    {
        id: 'log-1',
        timestamp: '2026-01-23T04:36:00Z',
        studentId: 'std-1',
        studentName: 'Jane Doe',
        type: 'LOGIN_SUCCESS',
        message: 'User logged in successfully.',
        administratorId: 'adm-1'
    },
    {
        id: 'log-2',
        timestamp: '2026-01-23T03:15:00Z',
        studentId: 'std-3',
        studentName: 'Mpho Mphaphudi',
        type: 'LOGIN_FAILURE',
        message: 'Attempted login while account is Suspended.',
        administratorId: 'adm-1'
    },
    {
        id: 'log-3',
        timestamp: '2026-01-22T10:00:00Z',
        studentId: 'std-2',
        studentName: 'John Smith',
        type: 'LOGIN_FAILURE',
        message: 'Attempted login while account is Pending.',
        administratorId: 'adm-1'
    }
];

let users: User[] = [];
let activityLogs: ActivityLog[] = [];
let dbInitialized = false;

function initializeDatabase() {
    if (dbInitialized) return;

    // This function should only run on the client
    if (typeof window === 'undefined') {
        return;
    }

    try {
        const storedUsers = localStorage.getItem(DB_USERS_KEY);
        users = storedUsers ? JSON.parse(storedUsers) : JSON.parse(JSON.stringify(initialUsers));

        const storedLogs = localStorage.getItem(DB_LOGS_KEY);
        activityLogs = storedLogs ? JSON.parse(storedLogs) : JSON.parse(JSON.stringify(initialActivityLogs));

        // Persist initial data if it wasn't already in localStorage
        if (!storedUsers) {
            localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
        }
        if (!storedLogs) {
            localStorage.setItem(DB_LOGS_KEY, JSON.stringify(activityLogs));
        }
    } catch (e) {
        console.error("Failed to initialize mock DB from localStorage", e);
        // Fallback to initial data
        users = JSON.parse(JSON.stringify(initialUsers));
        activityLogs = JSON.parse(JSON.stringify(initialActivityLogs));
    } finally {
        dbInitialized = true;
    }
}

function persistDatabase() {
    if (typeof window !== 'undefined') {
        localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
        localStorage.setItem(DB_LOGS_KEY, JSON.stringify(activityLogs));
    }
}

// --- Admin Functions ---

export async function addStudent(
  studentData: Omit<Student, 'id' | 'status' | 'activationToken' | 'type' | 'administratorId'>,
  administratorId: string
): Promise<Student> {
  initializeDatabase();
  await new Promise(resolve => setTimeout(resolve, 500));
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
  persistDatabase();
  // In a real app, you would send an email with the activation link here
  console.log(`Activation link for ${newStudent.name}: /auth/activate?token=${newStudent.activationToken}`);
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
  initializeDatabase();
  await new Promise(resolve => setTimeout(resolve, 500));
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
  };
  users.push(newAdmin);
  persistDatabase();
  return newAdmin;
}

export async function suspendStudent(studentId: string): Promise<User> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 300));
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');
    
    (users[userIndex] as Student).status = 'Suspended';
    persistDatabase();
    return users[userIndex];
}

export async function revokeStudent(studentId: string): Promise<User> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 300));
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');

    (users[userIndex] as Student).status = 'Revoked';
    persistDatabase();
    return users[userIndex];
}

export async function reactivateStudent(studentId: string): Promise<User> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 300));
    const userIndex = users.findIndex(u => u.id === studentId);
    if (userIndex === -1 || users[userIndex].type !== 'student') throw new Error('Student not found.');
    
    (users[userIndex] as Student).status = 'Active';
    persistDatabase();
    return users[userIndex];
}


// --- Student Functions ---

export async function activateStudent(token: string): Promise<Student> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 500));
    const userIndex = users.findIndex(u => u.type === 'student' && u.activationToken === token);
    
    if (userIndex === -1) {
        throw new Error("Invalid or expired activation token.");
    }

    const student = users[userIndex] as Student;
    // Password is not set, account is activated for passwordless login
    student.status = 'Active';
    student.activationToken = null;
    student.lastLogin = new Date().toISOString();

    users[userIndex] = student;
    persistDatabase();
    return student;
}

// --- Activity Log Functions ---

async function logActivity(
    administratorId: string,
    student: { id: string, name: string },
    type: ActivityLog['type'],
    message: string
) {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 50));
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
    persistDatabase();
}

export async function logCardViewEvent(studentId: string, success: boolean, reason: string): Promise<void> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 100));
    const student = users.find(u => u.id === studentId && u.type === 'student') as Student | undefined;

    if (!student) return;

    await logActivity(
        student.administratorId,
        { id: student.id, name: student.name },
        success ? 'VIEW_CARD_SUCCESS' : 'VIEW_CARD_FAILURE',
        reason
    );
}

export async function getActivitiesByAdminId(adminId: string): Promise<ActivityLog[]> {
    initializeDatabase();
    await new Promise((resolve) => setTimeout(resolve, 500));
    return activityLogs.filter(log => log.administratorId === adminId);
}

// --- General Auth ---

export async function loginUser(
  email: string,
  password: string,
  loginType: 'student' | 'administrator'
): Promise<User | null> {
  initializeDatabase();
  await new Promise(resolve => setTimeout(resolve, 500));
  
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
      persistDatabase();
  }
  return updatedUser;
}

export async function getStudentByToken(token: string): Promise<Student | null> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 200));
    const user = users.find(u => u.type === 'student' && u.activationToken === token);
    return (user as Student) || null;
}

export async function getStudentById(studentId: string): Promise<Student | null> {
    initializeDatabase();
    await new Promise(resolve => setTimeout(resolve, 200));
    const user = users.find(u => u.id === studentId && u.type === 'student');
    return (user as Student) || null;
}


// Mock get all users for admin
export async function getStudentsByAdminId(adminId: string): Promise<Student[]> {
    initializeDatabase();
    await new Promise((resolve) => setTimeout(resolve, 500));
    return users.filter(u => u.type === 'student' && u.administratorId === adminId) as Student[];
}
