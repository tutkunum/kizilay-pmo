// PERT (Program Evaluation and Review Technique) Calculations
export const calculatePERT = (optimistic, mostLikely, pessimistic) => {
  const O = parseFloat(optimistic) || 0;
  const M = parseFloat(mostLikely) || 0;
  const P = parseFloat(pessimistic) || 0;
  
  // Expected time (TE) = (O + 4M + P) / 6
  const expectedTime = (O + 4 * M + P) / 6;
  
  // Standard deviation (σ) = (P - O) / 6
  const standardDeviation = (P - O) / 6;
  
  // Variance (σ²) = ((P - O) / 6)²
  const variance = Math.pow(standardDeviation, 2);
  
  return {
    expectedTime,
    standardDeviation,
    variance,
    optimistic: O,
    mostLikely: M,
    pessimistic: P
  };
};

export const calculateProjectPERT = (activities, formValues) => {
  if (!activities.length) return null;
  
  const O = parseFloat(formValues.O) || 0;
  const M = parseFloat(formValues.M) || 0;
  const P = parseFloat(formValues.P) || 0;
  
  // Calculate total expected time for all activities
  const totalExpectedTime = activities.reduce((sum, act) => {
    const duration = parseInt(act.duration) || 0;
    const actPERT = calculatePERT(O, M, P);
    return sum + (duration * actPERT.expectedTime / actPERT.mostLikely);
  }, 0);
  
  // Calculate project standard deviation (sum of variances, then square root)
  const totalVariance = activities.reduce((sum, act) => {
    const duration = parseInt(act.duration) || 0;
    const actPERT = calculatePERT(O, M, P);
    return sum + (Math.pow(duration * actPERT.standardDeviation / actPERT.mostLikely, 2));
  }, 0);
  
  const projectStdDev = Math.sqrt(totalVariance);
  
  return {
    totalExpectedTime,
    projectStdDev,
    optimistic: O,
    mostLikely: M,
    pessimistic: P,
    activityCount: activities.length
  };
};
