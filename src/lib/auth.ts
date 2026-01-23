// This file mocks a user database and authentication logic.
// In a real application, this would be replaced with a proper authentication service.

export type User = Student | Staff | Administrator | Technician;

export interface Student {
  type: "student";
  id: string;
  name: string;
  initials: string;
  studentNumber: string;
  email: string;
  courseCode: string;
  campusName: string;
  passwordHash: string; // In a real app, never store plain text passwords
  photoUrl?: string;
  lastLogin?: string;
  cardStatus?: 'Active' | 'No Card';
}

export interface Staff {
  type: "staff";
  id: string;
  fullName: string;
  email: string;
  courseCode: string; // Representing department
  campusName: string;
  passwordHash: string;
  photoUrl?: string;
  lastLogin?: string;
  cardStatus?: 'Active' | 'No Card';
}

export interface Administrator {
    type: "administrator";
    id: string;
    fullName: string;
    email: string;
    workId: string;
    courseCode: string; // Representing department
    campusName: string;
    passwordHash: string;
    photoUrl?: string;
    lastLogin?: string;
    cardStatus?: 'Active' | 'No Card';
}

export interface Technician {
    type: "technician";
    id: string;
    fullName: string;
    email: string;
    workId: string;
    courseCode: string; // Representing department
    campusName: string;
    passwordHash: string;
    photoUrl?: string;
    lastLogin?: string;
    cardStatus?: 'Active' | 'No Card';
}


// Mock database
const users: User[] = [
  {
    type: "student",
    id: "std-1",
    name: "Jane Doe",
    initials: "J.D.",
    studentNumber: "20240001",
    email: "student@example.edu",
    courseCode: "CS101",
    campusName: "Main Campus",
    passwordHash: "password123", // For demo purposes
    photoUrl: "https://picsum.photos/seed/user-avatar/400/400",
    lastLogin: "2026-01-23T04:36:00Z",
    cardStatus: "Active",
  },
  {
    type: "staff",
    id: "stf-1",
    fullName: "Dr. Alan Smith",
    email: "staff@example.edu",
    courseCode: "Computer Science",
    campusName: "Main Campus",
    passwordHash: "password123",
    photoUrl: "https://picsum.photos/seed/staff-avatar/400/400",
    lastLogin: "2026-01-23T01:13:00Z",
    cardStatus: "Active",
  },
  {
    type: "administrator",
    id: "adm-1",
    fullName: "Admin User",
    email: "admin@example.edu",
    workId: "ADMIN01",
    courseCode: "Administration",
    campusName: "Main Campus",
    passwordHash: "password123",
    photoUrl: "https://picsum.photos/seed/admin-avatar/400/400",
    lastLogin: "2026-01-23T05:44:00Z",
    cardStatus: "Active",
  },
    {
    type: "technician",
    id: "tech-1",
    fullName: "Tech Support",
    email: "tech@example.edu",
    workId: "TECH01",
    courseCode: "IT Support",
    campusName: "Main Campus",
    passwordHash: "password123",
    photoUrl: "https://picsum.photos/seed/tech-avatar/400/400",
    lastLogin: "2025-11-24T02:28:00Z",
    cardStatus: "Active",
    },
    {
        type: "technician",
        id: "tech-2",
        fullName: "Humphrey Mphaphudi",
        email: "humphreymphaphudi@outlook.com",
        workId: "TECH02",
        courseCode: "IT Support",
        campusName: "Main Campus",
        passwordHash: "password123",
        lastLogin: "2025-11-24T02:28:00Z",
        cardStatus: "No Card",
    },
    {
        type: "administrator",
        id: "adm-2",
        fullName: "Jaden Smith",
        email: "jadensmith@outlook.com",
        workId: "ADMIN02",
        courseCode: "Administration",
        campusName: "Main Campus",
        passwordHash: "password123",
        lastLogin: "2025-11-24T10:50:00Z",
        cardStatus: "No Card",
    },
    {
        type: "student",
        id: "std-2",
        name: "Molatelo Sebola",
        initials: "M.S.",
        studentNumber: "212980571",
        email: "212980571@tut4life.ac.za",
        courseCode: "IS201",
        campusName: "Pretoria Campus",
        passwordHash: "password123",
        lastLogin: "2025-12-08T20:42:00Z",
        cardStatus: "No Card",
    },
    {
        type: "staff",
        id: "stf-2",
        fullName: "Mpho Mphaphudi",
        email: "mphomphaphudi@outlook.com",
        courseCode: "Business",
        campusName: "Main Campus",
        passwordHash: "password123",
        lastLogin: "2026-01-23T01:13:00Z",
        cardStatus: "No Card",
    },
    {
        type: "student",
        id: "std-3",
        name: "Mpho Mphaphudi",
        initials: "M.M.",
        studentNumber: "222655137",
        email: "222655137@tut4life.ac.za",
        courseCode: "GD101",
        campusName: "Arcadia Campus",
        passwordHash: "password123",
        photoUrl: "https://picsum.photos/seed/student-avatar2/400/400",
        lastLogin: "2026-01-23T04:36:00Z",
        cardStatus: "Active",
    },
    {
        type: "administrator",
        id: "adm-3",
        fullName: "Uncle Sewwyyy",
        email: "unclesewwyyy@outlook.com",
        workId: "ADMIN03",
        courseCode: "Management",
        campusName: "Main Campus",
        passwordHash: "password123",
        lastLogin: "2026-01-23T05:44:00Z",
        cardStatus: "No Card",
    }
];

// Mock registration
export async function registerUser(
  userData: Omit<User, "id" | "passwordHash" | "lastLogin" | "cardStatus">,
  password: string
): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay
  
  const existingUser = users.find((u) => u.email === userData.email);
  if (existingUser) {
    throw new Error("User with this email already exists.");
  }

  const newUser: User = {
    ...userData,
    id: `${userData.type}-${Math.random().toString(36).substr(2, 9)}`,
    passwordHash: password, // Storing plain text for demo only
    cardStatus: 'No Card',
    lastLogin: new Date().toISOString(),
  };

  users.push(newUser);
  return newUser;
}

// Mock login
export async function loginUser(
  email: string,
  password: string
): Promise<User | null> {
  await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay
  
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (user && user.passwordHash === password) {
    const updatedUser = { ...user, lastLogin: new Date().toISOString() };
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        users[userIndex] = updatedUser;
    }
    return updatedUser;
  }

  return null;
}

// Mock get all users for admin
export async function getAllUsers(): Promise<User[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [...users];
}
