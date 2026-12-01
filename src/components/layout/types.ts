export interface NavCategory {
  slug: string;
  name: string;
  description: string;
  icon: string;
  courseCount: number;
}

export interface NavFreeCourse {
  slug: string;
  title: string;
  category: { name: string };
}

export interface NavUser {
  email: string;
  role: "STUDENT" | "ADMIN";
  firstName: string;
  lastName: string;
  studentNumber: number | null;
  premium: boolean;
}
