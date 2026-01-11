/**
 * SandpackNode - Live Code Preview Component
 * Renders generated code inside a Sandpack instance
 * Used as a node in the Genetic Canvas (React Flow)
 */

import React, { memo, useMemo } from 'react';
import {
  Sandpack,
  SandpackProvider,
  SandpackLayout,
  SandpackPreview,
  SandpackCodeEditor,
  SandpackThemeProp,
} from '@codesandbox/sandpack-react';
import { motion } from 'framer-motion';
import { BWH_CONSTANTS } from '../../core/constants';
import { GeneticVariant } from '../../services/bwhApiClient';

// ============================================================================
// Types
// ============================================================================

interface SandpackNodeProps {
  variant: GeneticVariant;
  isSelected?: boolean;
  showCode?: boolean;
  onSelect?: (variantId: string) => void;
  width?: number;
  height?: number;
}

// ============================================================================
// Custom Theme
// ============================================================================

const bwhTheme: SandpackThemeProp = {
  colors: {
    surface1: BWH_CONSTANTS.COLORS.SURFACE,
    surface2: BWH_CONSTANTS.COLORS.BACKGROUND,
    surface3: '#252538',
    clickable: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
    base: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
    disabled: '#4D4D5A',
    hover: BWH_CONSTANTS.COLORS.PRIMARY,
    accent: BWH_CONSTANTS.COLORS.PRIMARY,
  },
  syntax: {
    plain: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
    comment: { color: '#6A6A7A', fontStyle: 'italic' },
    keyword: BWH_CONSTANTS.COLORS.PRIMARY,
    tag: BWH_CONSTANTS.COLORS.SECONDARY,
    punctuation: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
    definition: BWH_CONSTANTS.COLORS.ACCENT,
    property: '#79C7FF',
    static: BWH_CONSTANTS.COLORS.ACCENT,
    string: '#A8E890',
  },
  font: {
    body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"Fira Code", "Fira Mono", Menlo, Consolas, monospace',
    size: '13px',
    lineHeight: '1.6',
  },
};

// ============================================================================
// Component
// ============================================================================

export const SandpackNode: React.FC<SandpackNodeProps> = memo(({
  variant,
  isSelected = false,
  showCode = false,
  onSelect,
  width = 400,
  height = 500,
}) => {
  // Convert variant files to Sandpack format
  const sandpackFiles = useMemo(() => {
    const files: Record<string, string> = {};
    
    // Map variant files to sandpack file structure
    Object.entries(variant.files).forEach(([filename, content]) => {
      // Ensure filename starts with /
      const key = filename.startsWith('/') ? filename : `/${filename}`;
      files[key] = content;
    });

    // Ensure we have at least an App.js file
    if (!files['/App.js'] && !files['/App.tsx']) {
      // Check if there's any entry file
      const entryFile = Object.keys(files).find(f => 
        f.includes('App') || f.includes('index') || f.includes('main')
      );
      
      if (entryFile) {
        files['/App.js'] = files[entryFile];
      } else {
        // Fallback to first file
        const firstFile = Object.values(files)[0];
        if (firstFile) {
          files['/App.js'] = firstFile;
        }
      }
    }

    return files;
  }, [variant.files]);

  // Fitness score display
  const fitnessPercentage = Math.round(variant.fitness * 100);
  const fitnessColor = variant.fitness >= 0.8 
    ? '#10B981' // Green
    : variant.fitness >= 0.6 
      ? '#F59E0B' // Yellow
      : '#EF4444'; // Red

  const handleClick = () => {
    onSelect?.(variant.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={handleClick}
      style={{
        width,
        height,
        borderRadius: '16px',
        overflow: 'hidden',
        border: isSelected 
          ? `3px solid ${BWH_CONSTANTS.COLORS.PRIMARY}` 
          : '1px solid rgba(255,255,255,0.1)',
        boxShadow: isSelected 
          ? `0 0 30px rgba(139, 92, 246, 0.4)` 
          : '0 8px 32px rgba(0,0,0,0.3)',
        background: BWH_CONSTANTS.COLORS.SURFACE,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          background: BWH_CONSTANTS.COLORS.BACKGROUND,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Traffic lights */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FF5F56' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FFBD2E' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#27C93F' }} />
          </div>
          <span style={{ 
            color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY, 
            fontSize: '12px',
            marginLeft: '8px',
          }}>
            Variant {variant.id.substring(0, 8)}
          </span>
        </div>

        {/* Fitness Score */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY, fontSize: '12px' }}>
            Fitness:
          </span>
          <div
            style={{
              padding: '4px 10px',
              borderRadius: '12px',
              background: `${fitnessColor}20`,
              color: fitnessColor,
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {fitnessPercentage}%
          </div>
        </div>
      </div>

      {/* Sandpack Preview */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {Object.keys(sandpackFiles).length > 0 ? (
          <SandpackProvider
            template="react"
            theme={bwhTheme}
            files={sandpackFiles}
            options={{
              visibleFiles: ['/App.js'],
              activeFile: '/App.js',
              recompileMode: 'delayed',
              recompileDelay: 300,
            }}
          >
            <SandpackLayout>
              {showCode ? (
                <>
                  <SandpackCodeEditor 
                    showTabs={false}
                    showLineNumbers
                    showInlineErrors
                    wrapContent
                    style={{ height: (height - 80) / 2 }}
                  />
                  <SandpackPreview 
                    showNavigator={false}
                    showRefreshButton
                    style={{ height: (height - 80) / 2 }}
                  />
                </>
              ) : (
                <SandpackPreview 
                  showNavigator={false}
                  showRefreshButton={false}
                  style={{ height: height - 80 }}
                />
              )}
            </SandpackLayout>
          </SandpackProvider>
        ) : (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
            }}
          >
            No code generated yet
          </div>
        )}
      </div>

      {/* Footer with errors */}
      {variant.console_errors && variant.console_errors.length > 0 && (
        <div
          style={{
            padding: '8px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            borderTop: '1px solid rgba(239, 68, 68, 0.3)',
          }}
        >
          <span style={{ color: '#EF4444', fontSize: '11px' }}>
            ⚠️ {variant.console_errors.length} error(s)
          </span>
        </div>
      )}
    </motion.div>
  );
});

SandpackNode.displayName = 'SandpackNode';

export default SandpackNode;
