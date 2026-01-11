/**
 * GeneticCanvas - Infinite Canvas for Genetic Variations
 * Uses React Flow to display 4 code variations on a 2D plane
 */

import React, { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  NodeTypes,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { BWH_CONSTANTS } from '../../core/constants';
import { GeneticVariant } from '../../services/bwhApiClient';
import SandpackNode from './SandpackNode';

// ============================================================================
// Types
// ============================================================================

interface GeneticCanvasProps {
  population: GeneticVariant[];
  selectedVariantId: string | null;
  onSelectVariant: (variantId: string) => void;
  isGenerating?: boolean;
  progress?: number;
  phase?: string;
}

// Extend Record<string, unknown> to satisfy React Flow's node data constraint
interface VariantNodeData extends Record<string, unknown> {
  variant: GeneticVariant;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

// ============================================================================
// Custom Node Component
// ============================================================================

const VariantNode = ({ data }: { data: VariantNodeData }) => {
  return (
    <SandpackNode
      variant={data.variant}
      isSelected={data.isSelected}
      onSelect={data.onSelect}
      width={420}
      height={520}
      showCode={false}
    />
  );
};

const nodeTypes: NodeTypes = {
  variant: VariantNode as unknown as NodeTypes['variant'],
};

// ============================================================================
// Grid Layout Calculator
// ============================================================================

const calculateNodePositions = (count: number): { x: number; y: number }[] => {
  // 2x2 grid layout with spacing
  const SPACING_X = 500;
  const SPACING_Y = 600;
  const START_X = 50;
  const START_Y = 50;

  const positions: { x: number; y: number }[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 2);
    const col = i % 2;
    positions.push({
      x: START_X + col * SPACING_X,
      y: START_Y + row * SPACING_Y,
    });
  }

  return positions;
};

// ============================================================================
// Component
// ============================================================================

export const GeneticCanvas: React.FC<GeneticCanvasProps> = ({
  population,
  selectedVariantId,
  onSelectVariant,
  isGenerating = false,
  progress = 0,
  phase = '',
}) => {
  // Convert population to React Flow nodes
  const initialNodes: Node<VariantNodeData>[] = useMemo(() => {
    const positions = calculateNodePositions(population.length);

    return population.map((variant, index) => ({
      id: variant.id,
      type: 'variant',
      position: positions[index] || { x: 0, y: index * 600 },
      data: {
        variant,
        isSelected: variant.id === selectedVariantId,
        onSelect: onSelectVariant,
      },
      draggable: true,
    }));
  }, [population, selectedVariantId, onSelectVariant]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);

  // Update nodes when population changes
  React.useEffect(() => {
    const positions = calculateNodePositions(population.length);
    
    setNodes(
      population.map((variant, index) => ({
        id: variant.id,
        type: 'variant',
        position: nodes.find(n => n.id === variant.id)?.position || positions[index] || { x: 0, y: index * 600 },
        data: {
          variant,
          isSelected: variant.id === selectedVariantId,
          onSelect: onSelectVariant,
        },
        draggable: true,
      }))
    );
  }, [population, selectedVariantId, onSelectVariant]);

  // Custom styles
  const proOptions = { hideAttribution: true };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: BWH_CONSTANTS.COLORS.BACKGROUND,
      }}
    >
      {/* Loading Overlay */}
      <AnimatePresence>
        {isGenerating && population.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: BWH_CONSTANTS.COLORS.BACKGROUND,
              zIndex: 100,
            }}
          >
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                border: `4px solid ${BWH_CONSTANTS.COLORS.PRIMARY}`,
                borderTopColor: 'transparent',
              }}
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: 24,
                color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
                fontSize: 18,
                fontWeight: 500,
              }}
            >
              {phase || 'Initializing...'}
            </motion.p>
            <div
              style={{
                marginTop: 16,
                width: 200,
                height: 4,
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.3 }}
                style={{
                  height: '100%',
                  background: BWH_CONSTANTS.GRADIENTS.BUTTON,
                  borderRadius: 2,
                }}
              />
            </div>
            <p
              style={{
                marginTop: 8,
                color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
                fontSize: 14,
              }}
            >
              {Math.round(progress * 100)}% complete
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* React Flow Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={[]}
        onNodesChange={onNodesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.2,
          includeHiddenNodes: false,
        }}
        proOptions={proOptions}
        style={{
          background: BWH_CONSTANTS.COLORS.BACKGROUND,
        }}
        minZoom={0.2}
        maxZoom={1.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(255,255,255,0.05)"
        />
        <Controls
          style={{
            background: BWH_CONSTANTS.COLORS.SURFACE,
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        />
        <MiniMap
          nodeColor={(node) => {
            const data = node.data as VariantNodeData;
            if (data?.isSelected) return BWH_CONSTANTS.COLORS.PRIMARY;
            return BWH_CONSTANTS.COLORS.SURFACE;
          }}
          maskColor="rgba(0, 0, 0, 0.7)"
          style={{
            background: BWH_CONSTANTS.COLORS.SURFACE,
            borderRadius: 8,
          }}
        />
      </ReactFlow>

      {/* Phase Indicator */}
      {isGenerating && (
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 24px',
            background: 'rgba(0,0,0,0.8)',
            borderRadius: 12,
            border: `1px solid ${BWH_CONSTANTS.COLORS.PRIMARY}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            zIndex: 50,
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: BWH_CONSTANTS.COLORS.PRIMARY,
            }}
          />
          <span style={{ color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY, fontSize: 14 }}>
            {phase} - {Math.round(progress * 100)}%
          </span>
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && population.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            padding: 40,
          }}
        >
          <p
            style={{
              color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
              fontSize: 18,
              marginBottom: 16,
            }}
          >
            🧬 Enter a prompt to generate variations
          </p>
          <p
            style={{
              color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
              fontSize: 14,
              opacity: 0.7,
            }}
          >
            The AI will create 4 different versions for you to choose from
          </p>
        </div>
      )}
    </div>
  );
};

export default GeneticCanvas;
