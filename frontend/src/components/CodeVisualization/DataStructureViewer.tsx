/**
 * Data Structure Viewer Component
 * 
 * Tree/graph visualization, array manipulation visualization,
 * sorting algorithm animations, and dynamic programming table visualization
 */

import React, { useState, useEffect, useRef } from 'react';
import { DataStructureState, DataStructure } from '@/types/codeVisualization';
import { codeVisualizationService } from '@/services/codeVisualizationService';
import './DataStructureViewer.css';

interface DataStructureViewerProps {
  code: string;
  language: string;
  currentStep?: number;
  onStepChange?: (step: number) => void;
}

const DataStructureViewer: React.FC<DataStructureViewerProps> = ({
  code,
  language,
  currentStep = 0,
  onStepChange,
}) => {
  const [structureState, setStructureState] = useState<DataStructureState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (code && language) {
      loadStructureState();
    }
  }, [code, language, currentStep]);

  const loadStructureState = async () => {
    setIsLoading(true);
    try {
      const response = await codeVisualizationService.visualizeDataStructure(code, language, currentStep);
      if (response.success && response.data) {
        setStructureState(response.data);
      }
    } catch (error: any) {
      console.error('Failed to load data structure state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderArray = (data: any[]): JSX.Element => {
    return (
      <div className="ds-array">
        <div className="ds-array-header">Array</div>
        <div className="ds-array-items">
          {data.map((item, index) => (
            <div key={index} className="ds-array-item">
              <div className="ds-array-index">{index}</div>
              <div className="ds-array-value">{String(item)}</div>
            </div>
          ))}
        </div>
        {structureState?.structure.metadata?.size !== undefined && (
          <div className="ds-array-meta">Size: {structureState.structure.metadata.size}</div>
        )}
      </div>
    );
  };

  const renderTree = (data: any, metadata?: any): JSX.Element => {
    // Simple tree visualization
    return (
      <div className="ds-tree">
        <div className="ds-tree-header">Tree</div>
        <div className="ds-tree-content">
          {metadata?.root ? (
            <div className="ds-tree-node">
              <div className="ds-tree-node-value">{String(metadata.root)}</div>
              <div className="ds-tree-children">
                {metadata.nodes?.map((node: any, index: number) => (
                  <div key={index} className="ds-tree-node-child">
                    {String(node)}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="ds-tree-empty">No tree data available</div>
          )}
        </div>
      </div>
    );
  };

  const renderGraph = (data: any, metadata?: any): JSX.Element => {
    return (
      <div className="ds-graph">
        <div className="ds-graph-header">Graph</div>
        <div className="ds-graph-content">
          {metadata?.nodes && metadata.nodes.length > 0 ? (
            <div className="ds-graph-nodes">
              {metadata.nodes.map((node: any, index: number) => (
                <div key={index} className="ds-graph-node">
                  {String(node)}
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-graph-empty">No graph data available</div>
          )}
          {metadata?.edges && metadata.edges.length > 0 && (
            <div className="ds-graph-edges">
              <div className="ds-graph-edges-header">Edges:</div>
              {metadata.edges.map((edge: any, index: number) => (
                <div key={index} className="ds-graph-edge">
                  {String(edge)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderHashMap = (data: any): JSX.Element => {
    return (
      <div className="ds-hashmap">
        <div className="ds-hashmap-header">HashMap / Dictionary</div>
        <div className="ds-hashmap-items">
          {Object.entries(data).map(([key, value], index) => (
            <div key={index} className="ds-hashmap-item">
              <div className="ds-hashmap-key">{key}</div>
              <div className="ds-hashmap-value">{String(value)}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStack = (data: any[]): JSX.Element => {
    return (
      <div className="ds-stack">
        <div className="ds-stack-header">Stack</div>
        <div className="ds-stack-items">
          {data.length === 0 ? (
            <div className="ds-stack-empty">Stack is empty</div>
          ) : (
            data.slice().reverse().map((item, index) => (
              <div key={index} className="ds-stack-item">
                {String(item)}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderQueue = (data: any[]): JSX.Element => {
    return (
      <div className="ds-queue">
        <div className="ds-queue-header">Queue</div>
        <div className="ds-queue-items">
          {data.length === 0 ? (
            <div className="ds-queue-empty">Queue is empty</div>
          ) : (
            <>
              <div className="ds-queue-front">Front</div>
              {data.map((item, index) => (
                <div key={index} className="ds-queue-item">
                  {String(item)}
                </div>
              ))}
              <div className="ds-queue-back">Back</div>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderLinkedList = (data: any[]): JSX.Element => {
    return (
      <div className="ds-linkedlist">
        <div className="ds-linkedlist-header">Linked List</div>
        <div className="ds-linkedlist-items">
          {data.length === 0 ? (
            <div className="ds-linkedlist-empty">List is empty</div>
          ) : (
            data.map((item, index) => (
              <div key={index} className="ds-linkedlist-node">
                <div className="ds-linkedlist-value">{String(item)}</div>
                {index < data.length - 1 && <div className="ds-linkedlist-arrow">→</div>}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderDataStructure = (): JSX.Element => {
    if (!structureState) {
      return <div className="ds-empty">No data structure to display</div>;
    }

    const { structure } = structureState;

    switch (structure.type) {
      case 'array':
        return renderArray(Array.isArray(structure.data) ? structure.data : []);
      case 'tree':
        return renderTree(structure.data, structure.metadata);
      case 'graph':
        return renderGraph(structure.data, structure.metadata);
      case 'hashmap':
        return renderHashMap(typeof structure.data === 'object' ? structure.data : {});
      case 'stack':
        return renderStack(Array.isArray(structure.data) ? structure.data : []);
      case 'queue':
        return renderQueue(Array.isArray(structure.data) ? structure.data : []);
      case 'linkedlist':
        return renderLinkedList(Array.isArray(structure.data) ? structure.data : []);
      default:
        return <div className="ds-unknown">Unknown data structure type</div>;
    }
  };

  if (isLoading) {
    return <div className="ds-loading">Loading data structure visualization...</div>;
  }

  return (
    <div className="data-structure-viewer">
      <div className="ds-viewer-header">
        <h3>Data Structure Visualization</h3>
        {structureState && (
          <div className="ds-viewer-info">
            <span>Step: {structureState.step}</span>
            {structureState.operations.length > 0 && (
              <span>Operations: {structureState.operations.join(', ')}</span>
            )}
          </div>
        )}
      </div>
      <div className="ds-viewer-content">
        {renderDataStructure()}
      </div>
    </div>
  );
};

export default DataStructureViewer;



