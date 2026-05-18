// ── Existing user ────────────────────────────────────────────────
export const DUMMY_USER = {
  id: "USR-2024-0047", name: "Arjun Sharma",
  email: "arjun.sharma@email.com", password: "password123",
  phone: "+91 98765 43210", dob: "1995-04-12", gender: "Male",
  address: "42, Narmada Colony, Bhopal, MP 462003",
  emergencyContact: "Priya Sharma", emergencyPhone: "+91 98765 11111",
  photo: null, joinedDate: "2024-01-15", role: "patient",
};

// ── Role accounts (for role-based login) ────────────────────────
export const ROLE_ACCOUNTS = [
  { email: "arjun.sharma@email.com", password: "password123", role: "patient",   name: "Arjun Sharma"    },
  { email: "doctor@sehis.com",       password: "doctor123",   role: "doctor",    name: "Dr. Meera Joshi" },
  { email: "admin@sehis.com",        password: "admin123",    role: "admin",     name: "Admin User"      },
  { email: "responder@sehis.com",    password: "resp123",     role: "responder", name: "Ravi Kumar"      },
  { email: "hospital@sehis.com",     password: "hosp123",     role: "hospital",  name: "Apollo Hospital" },
];

// ── Medical data ─────────────────────────────────────────────────
export const DUMMY_MEDICAL = {
  bloodGroup: "B+", height: "175", weight: "72",
  allergies: ["Penicillin","Pollen","Dust Mites"],
  chronicDiseases: ["Mild Asthma"],
  currentMedications: ["Salbutamol Inhaler (as needed)","Cetirizine 10mg (seasonal)"],
  pastSurgeries: ["Appendectomy (2018)"],
  vaccinations: ["COVID-19 (Covishield)","Hepatitis B","Typhoid"],
  organDonor: true, smokingStatus: "Non-smoker", alcoholUse: "Occasional",
  doctorName: "Dr. Meera Joshi", doctorPhone: "+91 97654 32109",
  hospitalName: "Apollo Hospital, Bhopal",
  insuranceProvider: "Star Health Insurance", policyNumber: "SH-2024-78432",
  lastUpdated: "2024-11-20",
};

// ── Patient list ─────────────────────────────────────────────────
export const PATIENT_LIST = [
  { id:"USR-2024-0047", name:"Arjun Sharma",  age:29, gender:"Male",   bloodGroup:"B+",  status:"Active",   lastSeen:"2 hrs ago",   allergies:["Penicillin","Pollen"],    conditions:["Mild Asthma"],              phone:"+91 98765 43210", address:"Bhopal, MP"   },
  { id:"USR-2024-0031", name:"Sneha Verma",   age:34, gender:"Female", bloodGroup:"A+",  status:"Active",   lastSeen:"1 day ago",   allergies:["Sulfa"],                  conditions:["Hypertension"],             phone:"+91 91234 56789", address:"Indore, MP"   },
  { id:"USR-2024-0058", name:"Rohit Tiwari",  age:22, gender:"Male",   bloodGroup:"O-",  status:"Critical", lastSeen:"30 mins ago", allergies:["Aspirin","Latex"],        conditions:["Diabetes T2"],              phone:"+91 99876 54321", address:"Jabalpur, MP" },
  { id:"USR-2024-0012", name:"Kavita Patel",  age:45, gender:"Female", bloodGroup:"AB+", status:"Active",   lastSeen:"3 days ago",  allergies:[],                         conditions:[],                           phone:"+91 98112 33445", address:"Gwalior, MP"  },
  { id:"USR-2024-0074", name:"Deepak Singh",  age:58, gender:"Male",   bloodGroup:"B-",  status:"Inactive", lastSeen:"1 week ago",  allergies:["Penicillin"],             conditions:["Heart Disease"],            phone:"+91 70001 22334", address:"Ujjain, MP"   },
  { id:"USR-2024-0091", name:"Priya Nair",    age:27, gender:"Female", bloodGroup:"O+",  status:"Active",   lastSeen:"5 hrs ago",   allergies:["Dust Mites"],             conditions:["Migraine"],                 phone:"+91 88990 11223", address:"Bhopal, MP"   },
  { id:"USR-2024-0063", name:"Anil Chouhan",  age:41, gender:"Male",   bloodGroup:"A-",  status:"Active",   lastSeen:"2 days ago",  allergies:["Shellfish"],              conditions:["Asthma"],                   phone:"+91 76543 21098", address:"Sagar, MP"    },
  { id:"USR-2024-0039", name:"Meena Rathore", age:52, gender:"Female", bloodGroup:"B+",  status:"Critical", lastSeen:"10 mins ago", allergies:["Penicillin","NSAIDs"],   conditions:["Kidney Disease","Hypertension"], phone:"+91 93456 78901", address:"Rewa, MP" },
];

// ── Notifications ────────────────────────────────────────────────
export const NOTIFICATIONS = [
  { id:1, type:"alert",  title:"Critical Patient Alert",    body:"Rohit Tiwari (O-) admitted — has Aspirin allergy. Review before treatment.", time:"10 mins ago", read:false, role:["doctor","responder","hospital"] },
  { id:2, type:"update", title:"Medical Data Updated",      body:"Your medical records were updated successfully.",                            time:"2 hrs ago",   read:false, role:["patient"] },
  { id:3, type:"access", title:"Emergency Access Granted",  body:"Dr. Meera Joshi accessed your emergency card at Apollo Hospital.",           time:"3 hrs ago",   read:true,  role:["patient"] },
  { id:4, type:"system", title:"New Patient Registered",    body:"Priya Nair (O+) completed registration. Profile pending review.",           time:"5 hrs ago",   read:false, role:["admin","hospital"] },
  { id:5, type:"alert",  title:"Allergy Warning",           body:"Meena Rathore has Penicillin allergy — prescribed medication flagged.",     time:"20 mins ago", read:false, role:["doctor"] },
  { id:6, type:"system", title:"System Backup Complete",    body:"Daily backup completed. 847 records secured.",                             time:"6 hrs ago",   read:true,  role:["admin"] },
  { id:7, type:"access", title:"QR Scan Recorded",          body:"Emergency QR of Arjun Sharma scanned at City Hospital.",                   time:"1 day ago",   read:true,  role:["responder","hospital"] },
  { id:8, type:"update", title:"Hospital Stats Updated",    body:"Monthly report ready — 312 emergency accesses this month.",                time:"1 day ago",   read:true,  role:["hospital","admin"] },
];

// ── Recent Activity ──────────────────────────────────────────────
export const RECENT_ACTIVITY = [
  { id:1, type:"access",   text:"Emergency access granted to Dr. Meera Joshi", time:"2 hours ago",  color:"blue"  },
  { id:2, type:"update",   text:"Medical data updated — medications revised",   time:"3 days ago",   color:"green" },
  { id:3, type:"alert",    text:"Profile viewed at City Hospital, Bhopal",      time:"1 week ago",   color:"amber" },
  { id:4, type:"register", text:"Account created and health ID assigned",       time:"Nov 15, 2024", color:"cyan"  },
];

// ── Doctor stats ─────────────────────────────────────────────────
export const DOCTOR_STATS = {
  patientsToday:14, criticalCases:2, pendingReviews:5, emergencyAccesses:3,
  schedule:[
    { time:"09:00 AM", patient:"Arjun Sharma", type:"Follow-up",    status:"Done"    },
    { time:"10:30 AM", patient:"Sneha Verma",  type:"Consultation", status:"Done"    },
    { time:"12:00 PM", patient:"Rohit Tiwari", type:"Emergency",    status:"Urgent"  },
    { time:"02:00 PM", patient:"Kavita Patel", type:"Check-up",     status:"Pending" },
    { time:"04:00 PM", patient:"Deepak Singh", type:"Review",       status:"Pending" },
  ],
};

// ── Admin stats ──────────────────────────────────────────────────
export const ADMIN_STATS = {
  totalUsers:847, activeToday:124, newThisWeek:31,
  emergencyAccesses:312, systemHealth:98, dbSize:"2.4 GB",
  lastBackup:"Today 02:00 AM",
  roles:{ patient:791, doctor:38, responder:12, hospital:6 },
  recentLogs:[
    { action:"User registered",       user:"Priya Nair",   time:"5 hrs ago"   },
    { action:"Emergency card viewed", user:"Rohit Tiwari", time:"30 mins ago" },
    { action:"Admin login",           user:"Admin User",   time:"1 hr ago"    },
    { action:"Data backup",           user:"System",       time:"6 hrs ago"   },
    { action:"User deactivated",      user:"Deepak Singh", time:"1 day ago"   },
  ],
};

// ── Hospital stats ───────────────────────────────────────────────
export const HOSPITAL_STATS = {
  name:"Apollo Hospital, Bhopal",
  totalBeds:250, occupiedBeds:187, emergencyToday:23,
  registeredPatients:1240, doctorsOnDuty:18, criticalPatients:4,
  departments:[
    { name:"Emergency",   patients:23, capacity:30  },
    { name:"Cardiology",  patients:41, capacity:50  },
    { name:"Orthopedics", patients:28, capacity:40  },
    { name:"General",     patients:95, capacity:130 },
  ],
};

// ── Responder stats ──────────────────────────────────────────────
export const RESPONDER_STATS = {
  callsToday:8, activeIncidents:2, patientsHelped:312, avgResponseTime:"6.4 min",
  recentCalls:[
    { id:"INC-091", patient:"Rohit Tiwari",  type:"Road Accident",   status:"Active",   time:"30 mins ago", bloodGroup:"O-"  },
    { id:"INC-090", patient:"Meena Rathore", type:"Cardiac Event",   status:"Active",   time:"45 mins ago", bloodGroup:"B+"  },
    { id:"INC-089", patient:"Unknown",       type:"Unconscious",     status:"Resolved", time:"2 hrs ago",   bloodGroup:"—"   },
    { id:"INC-088", patient:"Anil Chouhan",  type:"Breathing Issue", status:"Resolved", time:"4 hrs ago",   bloodGroup:"A-"  },
    { id:"INC-087", patient:"Priya Nair",    type:"Severe Allergy",  status:"Resolved", time:"6 hrs ago",   bloodGroup:"O+"  },
  ],
};

export const DASHBOARD_STATS = [
  { label:"Health ID",   value:"USR-2024-0047", icon:"id",    color:"blue"  },
  { label:"Blood Group", value:"B+",            icon:"blood",  color:"red"   },
  { label:"Allergies",   value:"3 Recorded",    icon:"alert",  color:"amber" },
  { label:"Medications", value:"2 Active",       icon:"pill",   color:"green" },
];

export const EMERGENCY_SUMMARY = {
  name:"Arjun Sharma", age:29, bloodGroup:"B+",
  criticalAllergies:["Penicillin"], conditions:["Mild Asthma"],
  medications:["Salbutamol Inhaler"],
  emergencyContact:"Priya Sharma", emergencyPhone:"+91 98765 11111",
  doctorName:"Dr. Meera Joshi", doctorPhone:"+91 97654 32109",
};
