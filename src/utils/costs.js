// Cost calculation utilities
import { calculateResourceCosts } from './resources.js';

// Cost categories
export const COST_CATEGORIES = {
  LABOR: 'İş Gücü',
  EQUIPMENT: 'Ekipman',
  MATERIALS: 'Malzemeler',
  OVERHEAD: 'Genel Giderler',
  CONTINGENCY: 'Önlem Giderleri',
  QUALITY: 'Kalite Güvence',
  RISK: 'Risk Yönetimi'
};

// Default cost factors
export const DEFAULT_COST_FACTORS = {
  overheadRate: 0.15, // 15% of labor costs
  contingencyRate: 0.10, // 10% of total costs
  qualityRate: 0.05, // 5% of total costs
  riskRate: 0.03, // 3% of total costs
  profitMargin: 0.20 // 20% profit margin
};

// Calculate activity costs
export const calculateActivityCosts = (activity, resourceAssignments, resources, costFactors = DEFAULT_COST_FACTORS) => {
  const activityAssignments = resourceAssignments.filter(a => a.activityId === activity.id);
  
  // Direct costs (labor + equipment)
  const directCosts = activityAssignments.reduce((total, assignment) => {
    const resource = resources.find(r => r.id === assignment.resourceId);
    if (!resource) return total;
    return total + (assignment.allocatedHours * resource.costPerHour);
  }, 0);
  
  // Add activity-specific costs if defined
  const materialCosts = activity.materialCost || 0;
  const otherCosts = activity.otherCost || 0;
  
  const totalDirectCosts = directCosts + materialCosts + otherCosts;
  
  // Indirect costs
  const overheadCosts = totalDirectCosts * costFactors.overheadRate;
  const contingencyCosts = (totalDirectCosts + overheadCosts) * costFactors.contingencyRate;
  const qualityCosts = (totalDirectCosts + overheadCosts) * costFactors.qualityRate;
  const riskCosts = (totalDirectCosts + overheadCosts) * costFactors.riskRate;
  
  const totalCosts = totalDirectCosts + overheadCosts + contingencyCosts + qualityCosts + riskCosts;
  
  return {
    activityId: activity.id,
    activityName: activity.name,
    duration: activity.duration,
    costs: {
      labor: directCosts,
      materials: materialCosts,
      equipment: 0, // Included in labor for simplicity
      overhead: overheadCosts,
      contingency: contingencyCosts,
      quality: qualityCosts,
      risk: riskCosts,
      total: totalCosts
    },
    costPerDay: totalCosts / activity.duration,
    assignments: activityAssignments
  };
};

// Calculate total project costs
export const calculateProjectCosts = (activities, resourceAssignments, resources, costFactors = DEFAULT_COST_FACTORS) => {
  const activityCosts = activities.map(activity => 
    calculateActivityCosts(activity, resourceAssignments, resources, costFactors)
  );
  
  // Aggregate costs by category
  const totalCosts = activityCosts.reduce((totals, activity) => {
    Object.keys(activity.costs).forEach(category => {
      totals[category] = (totals[category] || 0) + activity.costs[category];
    });
    return totals;
  }, {});
  
  // Add profit margin
  const profitAmount = totalCosts.total * costFactors.profitMargin;
  const totalWithProfit = totalCosts.total + profitAmount;
  
  return {
    activityCosts,
    totalCosts,
    profitAmount,
    totalWithProfit,
    costFactors,
    budgetStatus: {
      totalBudget: totalWithProfit,
      spentToDate: totalCosts.total,
      remaining: profitAmount,
      utilizationRate: (totalCosts.total / totalWithProfit) * 100
    }
  };
};

// Calculate cost variance
export const calculateCostVariance = (plannedCosts, actualCosts) => {
  const variance = actualCosts - plannedCosts;
  const variancePercentage = plannedCosts > 0 ? (variance / plannedCosts) * 100 : 0;
  
  return {
    plannedCosts,
    actualCosts,
    variance,
    variancePercentage,
    status: variance > 0 ? 'Over Budget' : variance < 0 ? 'Under Budget' : 'On Budget'
  };
};

// Generate cost optimization suggestions
export const generateCostOptimization = (projectCosts, activities, resourceAssignments, resources) => {
  const suggestions = [];
  
  // Check for expensive resources
  const resourceCosts = calculateResourceCosts(resourceAssignments, resources);
  const expensiveResources = resourceCosts.costsByResource
    .filter(r => r.totalCost > 10000) // Resources costing more than 10k
    .sort((a, b) => b.totalCost - a.totalCost);
  
  if (expensiveResources.length > 0) {
    suggestions.push({
      type: 'resource_optimization',
      priority: 'high',
      title: 'Pahalı Kaynakları Gözden Geçirin',
      description: `${expensiveResources[0].resourceName} ₺${expensiveResources[0].totalCost.toLocaleString('tr-TR')} maliyetiyle en pahalı kaynak`,
      potentialSavings: expensiveResources[0].totalCost * 0.2, // 20% potential savings
      action: 'Daha uygun maliyetli alternatif kaynakları değerlendirin'
    });
  }
  
  // Check for long activities
  const longActivities = activities
    .filter(a => a.duration > 20)
    .sort((a, b) => b.duration - a.duration);
  
  if (longActivities.length > 0) {
    const activityCost = projectCosts.activityCosts.find(c => c.activityId === longActivities[0].id);
    if (activityCost) {
      suggestions.push({
        type: 'duration_optimization',
        priority: 'medium',
        title: 'Uzun Aktiviteleri Parçalara Ayırın',
        description: `${longActivities[0].name} ${longActivities[0].duration} gün sürüyor`,
        potentialSavings: activityCost.costs.total * 0.1, // 10% potential savings
        action: 'Aktiviteyi daha küçük parçalara bölerek verimliliği artırın'
      });
    }
  }
  
  // Check overhead costs
  const overheadPercentage = (projectCosts.totalCosts.overhead / projectCosts.totalCosts.total) * 100;
  if (overheadPercentage > 20) {
    suggestions.push({
      type: 'overhead_optimization',
      priority: 'medium',
      title: 'Genel Giderleri Azaltın',
      description: `Genel giderler %${overheadPercentage.toFixed(1)} oranında`,
      potentialSavings: projectCosts.totalCosts.overhead * 0.3, // 30% potential savings
      action: 'Operasyonel verimliliği artırarak genel giderleri düşürün'
    });
  }
  
  // Check for unassigned activities
  const unassignedActivities = activities.filter(activity => 
    !resourceAssignments.some(a => a.activityId === activity.id)
  );
  
  if (unassignedActivities.length > 0) {
    suggestions.push({
      type: 'resource_assignment',
      priority: 'low',
      title: 'Tüm Aktivitelere Kaynak Atayın',
      description: `${unassignedActivities.length} aktiviteye henüz kaynak atanmadı`,
      potentialSavings: 0,
      action: 'Kaynak atamalarını tamamlayarak maliyet hesaplamasını iyileştirin'
    });
  }
  
  return suggestions.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
};

// Calculate ROI (Return on Investment)
export const calculateROI = (totalCosts, expectedBenefits) => {
  const netBenefit = expectedBenefits - totalCosts;
  const roiPercentage = totalCosts > 0 ? (netBenefit / totalCosts) * 100 : 0;
  
  return {
    totalCosts,
    expectedBenefits,
    netBenefit,
    roiPercentage,
    paybackPeriod: netBenefit > 0 ? totalCosts / (netBenefit / 12) : null // months
  };
};

// Budget tracking
export const trackBudget = (projectCosts, budgetLimits) => {
  const budgetStatus = {};
  
  Object.keys(budgetLimits).forEach(category => {
    const actual = projectCosts.totalCosts[category] || 0;
    const budget = budgetLimits[category];
    const variance = actual - budget;
    const variancePercentage = budget > 0 ? (variance / budget) * 100 : 0;
    
    budgetStatus[category] = {
      budget,
      actual,
      variance,
      variancePercentage,
      status: variance > 0 ? 'Over Budget' : variance < 0 ? 'Under Budget' : 'On Budget'
    };
  });
  
  return budgetStatus;
};
