// Resource management utilities
import { DEFAULT_RESOURCES } from '../data/resources.js';

// Calculate resource utilization
export const calculateResourceUtilization = (assignments, resource, projectDuration) => {
  const resourceAssignments = assignments.filter(a => a.resourceId === resource.id);
  const totalAllocatedHours = resourceAssignments.reduce((sum, a) => sum + a.allocatedHours, 0);
  const totalAvailableHours = resource.capacity * projectDuration;
  const utilization = totalAvailableHours > 0 ? (totalAllocatedHours / totalAvailableHours) * 100 : 0;
  
  return {
    resourceId: resource.id,
    resourceName: resource.name,
    totalAllocatedHours,
    totalAvailableHours,
    utilization: Math.round(utilization * 100) / 100, // Round to 2 decimal places
    isOverallocated: utilization > 100,
    assignments: resourceAssignments
  };
};

// Check for resource conflicts
export const checkResourceConflicts = (assignments, activities) => {
  const conflicts = [];
  const resourceTimeline = {};
  
  // Build timeline for each resource
  assignments.forEach(assignment => {
    const activity = activities.find(a => a.id === assignment.activityId);
    if (!activity) return;
    
    if (!resourceTimeline[assignment.resourceId]) {
      resourceTimeline[assignment.resourceId] = [];
    }
    
    resourceTimeline[assignment.resourceId].push({
      activity,
      assignment,
      startDay: activity.es,
      endDay: activity.ef,
      hoursPerDay: assignment.allocatedHours / (activity.ef - activity.es)
    });
  });
  
  // Check for overlapping assignments
  Object.keys(resourceTimeline).forEach(resourceId => {
    const timeline = resourceTimeline[resourceId];
    
    for (let i = 0; i < timeline.length; i++) {
      for (let j = i + 1; j < timeline.length; j++) {
        const assignment1 = timeline[i];
        const assignment2 = timeline[j];
        
        // Check if assignments overlap
        if (
          (assignment1.startDay <= assignment2.endDay && assignment1.endDay >= assignment2.startDay) &&
          (assignment1.hoursPerDay + assignment2.hoursPerDay > 8) // Assuming 8 hours work day
        ) {
          conflicts.push({
            resourceId,
            resourceName: DEFAULT_RESOURCES.find(r => r.id === resourceId)?.name || 'Unknown',
            activity1: assignment1.activity,
            activity2: assignment2.activity,
            overlapDays: Math.max(0, Math.min(assignment1.endDay, assignment2.endDay) - Math.max(assignment1.startDay, assignment2.startDay)),
            totalHours: assignment1.hoursPerDay + assignment2.hoursPerDay
          });
        }
      }
    }
  });
  
  return conflicts;
};

// Calculate resource leveling suggestions
export const calculateResourceLeveling = (assignments, activities, resources) => {
  const conflicts = checkResourceConflicts(assignments, activities);
  const suggestions = [];
  
  conflicts.forEach(conflict => {
    const resource = resources.find(r => r.id === conflict.resourceId);
    const alternativeResources = resources.filter(r => 
      r.id !== conflict.resourceId && 
      r.type === resource.type &&
      r.available
    );
    
    // Suggest moving one activity to alternative resource
    suggestions.push({
      type: 'reassign',
      conflict,
      suggestion: `Aktivite ${conflict.activity2.id}'i ${conflict.resourceName} yerine ${alternativeResources[0]?.name || 'başka bir kaynağa'} atayın`,
      alternativeResources: alternativeResources.slice(0, 3)
    });
    
    // Suggest extending project duration
    suggestions.push({
      type: 'extend',
      conflict,
      suggestion: `Proje süresini ${conflict.overlapDays} gün uzatarak çakışmayı çözün`,
      extensionDays: conflict.overlapDays
    });
  });
  
  return suggestions;
};

// Calculate resource costs
export const calculateResourceCosts = (assignments, resources) => {
  let totalCost = 0;
  const costsByResource = {};
  
  assignments.forEach(assignment => {
    const resource = resources.find(r => r.id === assignment.resourceId);
    if (!resource) return;
    
    const cost = assignment.allocatedHours * resource.costPerHour;
    totalCost += cost;
    
    if (!costsByResource[resource.id]) {
      costsByResource[resource.id] = {
        resourceName: resource.name,
        resourceType: resource.type,
        totalHours: 0,
        totalCost: 0
      };
    }
    
    costsByResource[resource.id].totalHours += assignment.allocatedHours;
    costsByResource[resource.id].totalCost += cost;
  });
  
  return {
    totalCost,
    costsByResource: Object.values(costsByResource)
  };
};

// Get available resources for activity
export const getAvailableResources = (activity, resources, assignments) => {
  const activitySkills = activity.requiredSkills || [];
  const activityType = activity.type || 'general';
  
  return resources.filter(resource => {
    // Check if resource has required skills
    const hasRequiredSkills = activitySkills.length === 0 || 
      activitySkills.some(skill => resource.skills.includes(skill));
    
    // Check if resource is available
    const isAvailable = resource.available;
    
    // Check if resource is already over-allocated
    const utilization = calculateResourceUtilization(assignments, resource, 30); // Assume 30 day project
    const notOverallocated = utilization.utilization <= 100;
    
    return hasRequiredSkills && isAvailable && notOverallocated;
  });
};

// Auto-assign resources to activities
export const autoAssignResources = (activities, resources, assignments = []) => {
  const newAssignments = [...assignments];
  
  activities.forEach(activity => {
    // Skip if already has assignments
    const existingAssignments = newAssignments.filter(a => a.activityId === activity.id);
    if (existingAssignments.length > 0) return;
    
    // Get available resources
    const availableResources = getAvailableResources(activity, resources, newAssignments);
    
    if (availableResources.length > 0) {
      // Assign the best available resource (lowest utilization)
      const bestResource = availableResources.reduce((best, resource) => {
        const utilization = calculateResourceUtilization(newAssignments, resource, 30);
        const bestUtilization = calculateResourceUtilization(newAssignments, best, 30);
        return utilization.utilization < bestUtilization.utilization ? resource : best;
      });
      
      // Calculate hours needed (activity duration * 8 hours per day)
      const allocatedHours = activity.duration * 8;
      
      newAssignments.push({
        id: `assign-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        activityId: activity.id,
        resourceId: bestResource.id,
        allocatedHours,
        role: 'Team Member',
        assignedAt: new Date().toISOString()
      });
    }
  });
  
  return newAssignments;
};
