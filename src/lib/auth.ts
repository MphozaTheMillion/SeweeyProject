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
    photoUrl: "https://picsum.photos/seed/user-avatar/400/400"
  },
  {
    type: "staff",
    id: "stf-1",
    fullName: "Dr. Alan Smith",
    email: "staff@example.edu",
    courseCode: "Computer Science",
    campusName: "Main Campus",
    passwordHash: "password123",
    photoUrl: "https://picsum.photos/seed/staff-avatar/400/400"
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
    photoUrl: "https://picsum.photos/seed/admin-avatar/400/400"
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
    photoUrl: "https://picsum.photos/seed/tech-avatar/400/400"
    }
];

// Mock registration
export async function registerUser(
  userData: Omit<User, "id" | "passwordHash">,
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
    return user;
  }

  return null;
}

// Mock get all users for admin
export async function getAllUsers(): Promise<User[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return users;
}
