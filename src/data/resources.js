// Resource types and data structures
export const RESOURCE_TYPES = {
  PERSON: 'person',
  EQUIPMENT: 'equipment',
  FACILITY: 'facility',
  MATERIAL: 'material'
};

export const RESOURCE_SKILLS = {
  PROJECT_MANAGER: 'Proje Yönetimi',
  DEVELOPER: 'Yazılım Geliştirme',
  DESIGNER: 'Tasarım',
  ANALYST: 'Analiz',
  ENGINEER: 'Mühendislik',
  CONSULTANT: 'Danışmanlık',
  TECHNICIAN: 'Teknik Uzmanlık',
  ARCHITECT: 'Mimarlık'
};

// Default resource pool
export const DEFAULT_RESOURCES = [
  {
    id: 'res-001',
    name: 'Ahmet Yılmaz',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.PROJECT_MANAGER],
    capacity: 8, // hours per day
    costPerHour: 150,
    available: true,
    department: 'Yönetim'
  },
  {
    id: 'res-002',
    name: 'Ayşe Demir',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.DEVELOPER],
    capacity: 8,
    costPerHour: 120,
    available: true,
    department: 'IT'
  },
  {
    id: 'res-003',
    name: 'Mehmet Kaya',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.DEVELOPER],
    capacity: 8,
    costPerHour: 120,
    available: true,
    department: 'IT'
  },
  {
    id: 'res-004',
    name: 'Zeynep Çelik',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.DESIGNER],
    capacity: 8,
    costPerHour: 100,
    available: true,
    department: 'Tasarım'
  },
  {
    id: 'res-005',
    name: 'Mustafa Öztürk',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.ENGINEER],
    capacity: 8,
    costPerHour: 110,
    available: true,
    department: 'Mühendislik'
  },
  {
    id: 'res-006',
    name: 'Fatma Polat',
    type: RESOURCE_TYPES.PERSON,
    skills: [RESOURCE_SKILLS.ANALYST],
    capacity: 8,
    costPerHour: 90,
    available: true,
    department: 'Analiz'
  },
  {
    id: 'eqp-001',
    name: 'Sunucu (Server)',
    type: RESOURCE_TYPES.EQUIPMENT,
    skills: ['Altyapı'],
    capacity: 24, // available 24 hours
    costPerHour: 5,
    available: true,
    department: 'IT'
  },
  {
    id: 'eqp-002',
    name: 'Test Cihazı',
    type: RESOURCE_TYPES.EQUIPMENT,
    skills: ['Test'],
    capacity: 8,
    costPerHour: 10,
    available: true,
    department: 'Kalite'
  },
  {
    id: 'fac-001',
    name: 'Toplantı Odası A',
    type: RESOURCE_TYPES.FACILITY,
    skills: ['Toplantı'],
    capacity: 8,
    costPerHour: 20,
    available: true,
    department: 'Yönetim'
  },
  {
    id: 'fac-002',
    name: 'Laboratuvar',
    type: RESOURCE_TYPES.FACILITY,
    skills: ['Araştırma'],
    capacity: 12,
    costPerHour: 15,
    available: true,
    department: 'R&D'
  }
];

// Resource assignment structure
export const createResourceAssignment = (activityId, resourceId, allocatedHours, role = 'Team Member') => ({
  id: `assign-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  activityId,
  resourceId,
  allocatedHours,
  role,
  assignedAt: new Date().toISOString()
});
