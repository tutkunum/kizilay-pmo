import React, { useCallback, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  ConnectionLineType,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Node types for different activity categories
const nodeTypes = {
  critical: 'default',
  normal: 'default',
  start: 'input',
  end: 'output',
};

// Custom node component
const CustomNode = ({ data, selected }) => {
  const isCritical = data.isCritical;
  
  return (
    <div 
      className={`custom-node ${isCritical ? 'critical' : 'normal'} ${selected ? 'selected' : ''}`}
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: `2px solid ${isCritical ? '#c0392b' : '#3498db'}`,
        backgroundColor: isCritical ? '#fadbd8' : '#ebf5fb',
        minWidth: '120px',
        textAlign: 'center',
        boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.1)',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ fontWeight: '600', fontSize: '12px', marginBottom: '4px' }}>
        {data.id}
      </div>
      <div style={{ fontSize: '11px', color: '#2c3e50' }}>
        {data.name}
      </div>
      <div style={{ fontSize: '10px', color: '#7f8c8d', marginTop: '4px' }}>
        {data.duration} gün
      </div>
      {isCritical && (
        <div style={{
          fontSize: '9px',
          color: '#c0392b',
          fontWeight: '600',
          marginTop: '4px',
          padding: '2px 6px',
          backgroundColor: '#fde8e6',
          borderRadius: '4px',
        }}>
          KRİTİK
        </div>
      )}
    </div>
  );
};

// Calculate node positions using hierarchical layout
const calculateNodePositions = (activities) => {
  const nodes = [];
  const edges = [];
  const levels = {};
  const visited = new Set();
  
  // Find start nodes (no predecessors)
  const startNodes = activities.filter(act => !act.predecessors || act.predecessors.trim() === '');
  
  // Build levels using BFS
  const queue = startNodes.map(node => ({ node, level: 0 }));
  
  while (queue.length > 0) {
    const { node, level } = queue.shift();
    
    if (visited.has(node.id)) continue;
    visited.add(node.id);
    
    if (!levels[level]) levels[level] = [];
    levels[level].push(node);
    
    // Find successors
    const successors = activities.filter(act => 
      act.predecessors && act.predecessors.split(',').map(p => p.trim()).includes(node.id)
    );
    
    successors.forEach(successor => {
      queue.push({ node: successor, level: level + 1 });
    });
  }
  
  // Create nodes with positions
  const nodeWidth = 180;
  const nodeHeight = 100;
  const horizontalSpacing = 200;
  const verticalSpacing = 150;
  
  Object.keys(levels).forEach(level => {
    const levelNodes = levels[level];
    const levelWidth = levelNodes.length * horizontalSpacing;
    const startX = (levelWidth - horizontalSpacing) / 2;
    
    levelNodes.forEach((node, index) => {
      const x = startX + (index * horizontalSpacing);
      const y = parseInt(level) * verticalSpacing + 50;
      
      nodes.push({
        id: node.id,
        type: 'custom',
        position: { x, y },
        data: {
          id: node.id,
          name: node.name,
          duration: node.duration,
          isCritical: node.critical || false,
          es: node.es || 0,
          ef: node.ef || 0,
          ls: node.ls || 0,
          lf: node.lf || 0,
          float: node.float || 0,
        },
      });
    });
  });
  
  // Create edges
  activities.forEach(act => {
    if (act.predecessors) {
      const predecessors = act.predecessors.split(',').map(p => p.trim()).filter(p => p);
      predecessors.forEach(pred => {
        edges.push({
          id: `${pred}-${act.id}`,
          source: pred,
          target: act.id,
          type: 'smoothstep',
          style: {
            stroke: act.critical ? '#c0392b' : '#95a5a6',
            strokeWidth: act.critical ? 3 : 2,
          },
          animated: act.critical,
          label: `${pred} → ${act.id}`,
          labelStyle: {
            fontSize: '10px',
            fontWeight: '500',
          },
        });
      });
    }
  });
  
  return { nodes, edges };
};

export const NetworkDiagram = ({ activities, computed }) => {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => calculateNodePositions(computed),
    [computed]
  );
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);
  
  return (
    <div style={{ width: '100%', height: '600px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #e9ecef' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
        attributionPosition="bottom-left"
      >
        <Background color="#e9ecef" gap={20} />
        <Controls />
        <MiniMap 
          nodeColor={(node) => node.data.isCritical ? '#c0392b' : '#3498db'}
          style={{ backgroundColor: '#f8f9fa' }}
        />
        <Panel position="top-right">
          <div style={{
            background: 'white',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #e9ecef',
            fontSize: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}>
            <div style={{ fontWeight: '600', marginBottom: '8px', color: '#2c3e50' }}>
              Ağ Diyagramı
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#c0392b', borderRadius: '2px' }}></div>
              <span style={{ fontSize: '11px', color: '#7f8c8d' }}>Kritik Aktivite</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#3498db', borderRadius: '2px' }}></div>
              <span style={{ fontSize: '11px', color: '#7f8c8d' }}>Normal Aktivite</span>
            </div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default NetworkDiagram;
