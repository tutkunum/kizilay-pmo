// CPM (Critical Path Method) Calculations
export const computeCPM = (activities) => {
  if (!activities.length) return [];
  
  // Create adjacency list for dependencies
  const adj = {};
  activities.forEach(act => {
    adj[act.id] = [];
    if (act.predecessors) {
      act.predecessors.split(',').forEach(pred => {
        pred = pred.trim();
        if (pred) adj[act.id].push(pred);
      });
    }
  });
  
  // Topological sort
  const sorted = [];
  const visited = new Set();
  const temp = new Set();
  
  const visit = (node) => {
    if (temp.has(node)) throw new Error('Cycle detected');
    if (visited.has(node)) return;
    temp.add(node);
    (adj[node] || []).forEach(child => visit(child));
    temp.delete(node);
    visited.add(node);
    sorted.push(node);
  };
  
  activities.forEach(act => {
    if (!visited.has(act.id)) visit(act.id);
  });
  
  // Calculate ES, EF, LS, LF, Float
  const result = activities.map(act => {
    const duration = parseInt(act.duration) || 0;
    const predecessors = act.predecessors ? act.predecessors.split(',').map(p => p.trim()).filter(p => p) : [];
    
    // Early Start (ES) and Early Finish (EF)
    let es = 0;
    if (predecessors.length > 0) {
      es = Math.max(...predecessors.map(pred => {
        const predAct = activities.find(a => a.id === pred);
        return predAct ? predAct.ef : 0;
      }));
    }
    const ef = es + duration;
    
    // Late Start (LS) and Late Finish (LF) - backward pass
    let lf = ef; // Initialize with EF
    let ls = lf - duration;
    
    // Find activities that depend on this one
    const dependents = activities.filter(a => 
      a.predecessors && a.predecessors.includes(act.id)
    );
    
    if (dependents.length > 0) {
      lf = Math.min(...dependents.map(dep => dep.ls || Infinity));
      ls = lf - duration;
    }
    
    // Float (slack)
    const float = ls - es;
    
    return {
      ...act,
      duration,
      es,
      ef,
      ls,
      lf,
      float,
      critical: float === 0
    };
  });
  
  return result;
};

export const getCriticalPath = (computed) => {
  return computed.filter(a => a.critical).sort((a, b) => a.es - b.es);
};

export const getProjectDuration = (computed) => {
  return computed.length ? Math.max(...computed.map(a => a.ef)) : 0;
};
