export const complaints = [
  {
    id: "CV-2026-1248",
    title: "Pothole on Main Road",
    category: "Road & Footpath",
    department: "Public Works Department",
    priority: 9,
    status: "In Progress",
    location: "Main Road, Near Market",
    submitted: "18 May 2026",
    description: "Large pothole causing traffic problems and risk to two-wheelers.",
  },
  {
    id: "CV-2026-1247",
    title: "Street light not working",
    category: "Street Light",
    department: "Electrical Department",
    priority: 6,
    status: "In Progress",
    location: "Ward 12",
    submitted: "18 May 2026",
    description: "Street light has not been working for the last three days.",
  },
  {
    id: "CV-2026-1246",
    title: "Garbage not collected",
    category: "Garbage",
    department: "Sanitation Department",
    priority: 3,
    status: "Resolved",
    location: "Ward 8",
    submitted: "17 May 2026",
    description: "Garbage collection has not happened for two days.",
  },
  {
    id: "CV-2026-1245",
    title: "Water leakage near school",
    category: "Water Supply",
    department: "Water Supply Department",
    priority: 8,
    status: "Assigned",
    location: "Ward 4",
    submitted: "17 May 2026",
    description: "Major water leakage near a school entrance.",
  },
];

export const statistics = {
  total: 1248,
  progress: 426,
  resolved: 782,
  highPriority: 132,
  avgResolution: "2.4 Days",
};

export const trendData = [
  { day: "18 May", complaints: 140 },
  { day: "19 May", complaints: 215 },
  { day: "20 May", complaints: 160 },
  { day: "21 May", complaints: 100 },
  { day: "22 May", complaints: 185 },
  { day: "23 May", complaints: 155 },
  { day: "24 May", complaints: 245 },
];

export const categoryData = [
  { name: "Road", value: 32 },
  { name: "Water", value: 22 },
  { name: "Garbage", value: 18 },
  { name: "Street Light", value: 12 },
  { name: "Sewage", value: 9 },
  { name: "Other", value: 7 },
];