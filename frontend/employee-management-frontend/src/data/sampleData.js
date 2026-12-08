export const employees = [
  {
    id: 1,
    name: "Krishna",
    email: "krishna@gmail.com",
    department: "Backend Development",
    project: "Movie Ticket Booking System",
    allocation: "PROJECT",
    status: "Active",
  },
  {
    id: 2,
    name: "Arun Kumar",
    email: "arun@gmail.com",
    department: "Frontend Development",
    project: "-",
    allocation: "BENCH",
    status: "Active",
  },
  {
    id: 3,
    name: "Priya",
    email: "priya@gmail.com",
    department: "Testing",
    project: "Employee Management System",
    allocation: "PROJECT",
    status: "Active",
  },
];

export const departments = [
  { id: 1, name: "Backend Development", employees: 8 },
  { id: 2, name: "Frontend Development", employees: 6 },
  { id: 3, name: "Testing", employees: 5 },
  { id: 4, name: "DevOps", employees: 4 },
  { id: 5, name: "Database Administration", employees: 3 },
  { id: 6, name: "UI/UX Design", employees: 4 },
];

export const projects = [
  {
    id: 1,
    name: "Movie Ticket Booking System",
    description: "Online movie ticket booking application",
    status: "ACTIVE",
  },
  {
    id: 2,
    name: "Employee Management System",
    description: "Employee and resource management application",
    status: "ACTIVE",
  },
];

export const leaves = [
  {
    id: 1,
    employee: "Krishna",
    type: "Casual Leave",
    from: "2026-12-10",
    to: "2026-12-11",
    status: "PENDING",
  },
  {
    id: 2,
    employee: "Arun Kumar",
    type: "Sick Leave",
    from: "2026-12-12",
    to: "2026-12-12",
    status: "APPROVED",
  },
];