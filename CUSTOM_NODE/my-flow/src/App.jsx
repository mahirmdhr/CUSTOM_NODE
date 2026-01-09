import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Plus, Save, Upload, Trash2, Layers } from 'lucide-react';
import './App.css';

// Reusable Custom Node Component
const CustomNode = ({ data, isConnectable }) => {
  return (
    <div className="custom-node">
      <Handle 
        type="target" 
        position={Position.Top} 
        isConnectable={isConnectable}
        className="node-handle"
      />
      
      <div className="node-content">
        <div className="node-header">
          <div className={`node-status ${data.status === 'active' ? 'active' : 'inactive'}`} />
          <h3 className="node-title">{data.title}</h3>
        </div>
        
        <div className="node-description">{data.description}</div>
        
        {data.metadata && (
          <div className="node-metadata">
            <div className="metadata-row">
              <span className="metadata-label">Type:</span> {data.metadata.type}
            </div>
            <div className="metadata-row metadata-id">
              ID: {data.metadata.id}
            </div>
          </div>
        )}
      </div>
      
      <Handle 
        type="source" 
        position={Position.Bottom} 
        isConnectable={isConnectable}
        className="node-handle"
      />
    </div>
  );
};

// Register custom node types
const nodeTypes = {
  customNode: CustomNode,
};

// Available node templates for sidebar
const NODE_TEMPLATES = [
  {
    type: 'process',
    label: 'Process',
    description: 'Processing step',
    icon: '⚙️',
    color: 'process',
  },
  {
    type: 'action',
    label: 'Action',
    description: 'Action step',
    icon: '▶️',
    color: 'action',
  },
  {
    type: 'decision',
    label: 'Decision',
    description: 'Decision point',
    icon: '◆',
    color: 'decision',
  },
  {
    type: 'output',
    label: 'Output',
    description: 'Output result',
    icon: '📤',
    color: 'output',
  },
];

// Placeholder data structure - this will come from backend
const PLACEHOLDER_DATA = {
  nodes: [
    {
      id: '1',
      type: 'customNode',
      position: { x: 250, y: 50 },
      data: {
        title: 'Start Process',
        description: 'Initial entry point',
        status: 'active',
        metadata: { type: 'process', id: 'node-001' },
      },
    },
    {
      id: '2',
      type: 'customNode',
      position: { x: 100, y: 200 },
      data: {
        title: 'Validate Input',
        description: 'Check data validity',
        status: 'active',
        metadata: { type: 'action', id: 'node-002' },
      },
    },
    {
      id: '3',
      type: 'customNode',
      position: { x: 400, y: 200 },
      data: {
        title: 'Transform Data',
        description: 'Process and transform',
        status: 'active',
        metadata: { type: 'action', id: 'node-003' },
      },
    },
    {
      id: '4',
      type: 'customNode',
      position: { x: 250, y: 350 },
      data: {
        title: 'Decision Gate',
        description: 'Route based on condition',
        status: 'active',
        metadata: { type: 'decision', id: 'node-004' },
      },
    },
    {
      id: '5',
      type: 'customNode',
      position: { x: 250, y: 500 },
      data: {
        title: 'Final Output',
        description: 'Return result',
        status: 'inactive',
        metadata: { type: 'output', id: 'node-005' },
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#3b82f6' } },
    { id: 'e1-3', source: '1', target: '3', animated: true, style: { stroke: '#3b82f6' } },
    { id: 'e2-4', source: '2', target: '4', style: { stroke: '#6b7280' } },
    { id: 'e3-4', source: '3', target: '4', style: { stroke: '#6b7280' } },
    { id: 'e4-5', source: '4', target: '5', style: { stroke: '#6b7280' } },
  ],
};

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(PLACEHOLDER_DATA.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(PLACEHOLDER_DATA.edges);
  const [nodeIdCounter, setNodeIdCounter] = useState(6);
  const reactFlowWrapper = useRef(null);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  // Add new node to canvas
  const addNodeToCanvas = (template) => {
    const newNode = {
      id: `${nodeIdCounter}`,
      type: 'customNode',
      position: { 
        x: Math.random() * 300 + 150, 
        y: Math.random() * 200 + 100 
      },
      data: {
        title: `${template.label} ${nodeIdCounter}`,
        description: template.description,
        status: 'active',
        metadata: {
          type: template.type,
          id: `node-${String(nodeIdCounter).padStart(3, '0')}`
        },
      },
    };
    
    setNodes((nds) => [...nds, newNode]);
    setNodeIdCounter(nodeIdCounter + 1);
  };

  // Load data from backend (placeholder)
  const loadDataFromBackend = async () => {
    // TODO: Replace with actual API call
    // const response = await fetch('/api/flow-data');
    // const data = await response.json();
    // setNodes(data.nodes);
    // setEdges(data.edges);
    
    console.log('Loading data from backend...');
    setNodes(PLACEHOLDER_DATA.nodes);
    setEdges(PLACEHOLDER_DATA.edges);
    alert('Data loaded from placeholder!');
  };

  // Save data to backend (placeholder)
  const saveDataToBackend = async () => {
    // TODO: Replace with actual API call
    // await fetch('/api/flow-data', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ nodes, edges })
    // });
    
    const flowData = {
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: edge.animated
      }))
    };
    
    console.log('Saving to backend:', flowData);
    alert('Data saved! Check console for JSON structure.');
  };

  // Clear canvas
  const clearCanvas = () => {
    if (window.confirm('Clear all nodes and connections?')) {
      setNodes([]);
      setEdges([]);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="sidebar-title">
            <Layers size={20} color="#2563eb" />
            <h2>Components</h2>
          </div>
          <p className="sidebar-subtitle">Drag or click to add nodes</p>
        </div>

        {/* Node Templates */}
        <div className="templates-container">
          <div className="templates-list">
            {NODE_TEMPLATES.map((template, idx) => (
              <div
                key={idx}
                className={`template-card template-${template.color}`}
                onClick={() => addNodeToCanvas(template)}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/reactflow', JSON.stringify(template));
                  e.dataTransfer.effectAllowed = 'move';
                }}
              >
                <div className="template-content">
                  <span className="template-icon">{template.icon}</span>
                  <div className="template-info">
                    <p className="template-label">{template.label}</p>
                    <p className="template-description">{template.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="sidebar-footer">
          <div className="button-grid">
            <button onClick={loadDataFromBackend} className="btn btn-primary">
              <Upload size={14} />
              Load
            </button>
            <button onClick={saveDataToBackend} className="btn btn-success">
              <Save size={14} />
              Save
            </button>
          </div>
          <button onClick={clearCanvas} className="btn btn-danger btn-full">
            <Trash2 size={14} />
            Clear Canvas
          </button>
          
          {/* Stats */}
          <div className="stats">
            <span>Nodes: <strong>{nodes.length}</strong></span>
            <span>Edges: <strong>{edges.length}</strong></span>
          </div>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="main-area">
        {/* Top Bar */}
        <div className="top-bar">
          <h1>Flow Builder</h1>
          <div className="top-bar-status">
            <span className="status-badge">Ready</span>
          </div>
        </div>

        {/* React Flow Canvas */}
        <div className="canvas-container" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-left"
          >
            <Controls />
            <MiniMap 
              nodeStrokeColor={(n) => {
                if (n.data?.metadata?.type === 'process') return '#3b82f6';
                if (n.data?.metadata?.type === 'action') return '#10b981';
                if (n.data?.metadata?.type === 'decision') return '#f59e0b';
                if (n.data?.metadata?.type === 'output') return '#8b5cf6';
                return '#000';
              }}
              nodeColor={(n) => {
                if (n.data?.metadata?.type === 'process') return '#dbeafe';
                if (n.data?.metadata?.type === 'action') return '#d1fae5';
                if (n.data?.metadata?.type === 'decision') return '#fef3c7';
                if (n.data?.metadata?.type === 'output') return '#ede9fe';
                return '#fff';
              }}
              nodeBorderRadius={2}
            />
            <Background color="#aaa" gap={16} />
            
            <Panel position="top-right">
              <div className="panel-box">
                <div className="panel-title">Controls</div>
                <div className="panel-item">• Drag nodes to move</div>
                <div className="panel-item">• Connect via handles</div>
                <div className="panel-item">• Scroll to zoom</div>
              </div>
            </Panel>
          </ReactFlow>
        </div>
      </main>
    </div>
  );
}

export default App;