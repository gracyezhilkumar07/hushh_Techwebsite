/**
 * EditorPage - Main AI Website Builder Interface
 * Combines prompt input, generation, and 4-variant canvas display
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BWH_CONSTANTS } from '../../core/constants';
import { useBWHAuth } from '../../hooks/useBWHAuth';
import { useGeneration } from '../../hooks/useGeneration';
import { useEvolutionStream } from '../../hooks/useEvolutionStream';
import { GeneticVariant } from '../../services/bwhApiClient';
import GeneticCanvas from '../components/GeneticCanvas';
import GeneticSelector, { Variant } from '../components/GeneticSelector';

// ============================================================================
// Helpers
// ============================================================================

/**
 * Convert GeneticVariant (from API) to Variant (for UI components)
 */
const toDisplayVariant = (gv: GeneticVariant, index: number): Variant => ({
  id: gv.id,
  name: `Variation ${String.fromCharCode(65 + index)}`, // A, B, C, D
  previewUrl: gv.screenshot_url || '',
  score: Math.round(gv.fitness * 100), // Convert 0-1 to 0-100
  status: gv.console_errors.length > 0 ? 'error' : gv.screenshot_url ? 'completed' : 'pending',
  code: gv.files,
});

// ============================================================================
// Types
// ============================================================================

interface CreditsDisplayProps {
  credits: number;
}

// ============================================================================
// Sub-components
// ============================================================================

const CreditsDisplay: React.FC<CreditsDisplayProps> = ({ credits }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '8px 16px',
      background: 'rgba(139, 92, 246, 0.15)',
      borderRadius: 20,
      border: '1px solid rgba(139, 92, 246, 0.3)',
    }}
  >
    <span style={{ fontSize: 16 }}>⚡</span>
    <span style={{ color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY, fontSize: 14, fontWeight: 500 }}>
      {credits} credits
    </span>
  </div>
);

const Header: React.FC<{ credits: number; onBack: () => void; projectName?: string }> = ({
  credits,
  onBack,
  projectName,
}) => (
  <header
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px',
      background: BWH_CONSTANTS.COLORS.SURFACE,
      borderBottom: '1px solid rgba(255,255,255,0.1)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <button
        onClick={onBack}
        style={{
          background: 'transparent',
          border: 'none',
          color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
          cursor: 'pointer',
          fontSize: 20,
          padding: 8,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        ←
      </button>
      <div>
        <h1
          style={{
            color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
            fontSize: 18,
            fontWeight: 600,
            margin: 0,
          }}
        >
          {projectName || 'New Project'}
        </h1>
        <p
          style={{
            color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
            fontSize: 12,
            margin: '4px 0 0 0',
          }}
        >
          AI Website Builder
        </p>
      </div>
    </div>
    <CreditsDisplay credits={credits} />
  </header>
);

const PromptInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
}> = ({ value, onChange, onSubmit, isLoading, placeholder }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div
      style={{
        padding: 16,
        background: BWH_CONSTANTS.COLORS.SURFACE,
        borderTop: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 12,
          maxWidth: 900,
          margin: '0 auto',
        }}
      >
        <div
          style={{
            flex: 1,
            position: 'relative',
          }}
        >
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Describe your website... (e.g., 'A landing page for a coffee shop with hero section, menu, and contact form')"}
            disabled={isLoading}
            style={{
              width: '100%',
              minHeight: 60,
              maxHeight: 120,
              padding: '14px 16px',
              background: BWH_CONSTANTS.COLORS.BACKGROUND,
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 12,
              color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
              fontSize: 15,
              resize: 'none',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>
        <motion.button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            padding: '14px 28px',
            background: isLoading || !value.trim() 
              ? 'rgba(139, 92, 246, 0.3)' 
              : BWH_CONSTANTS.GRADIENTS.BUTTON,
            border: 'none',
            borderRadius: 12,
            color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
            fontSize: 15,
            fontWeight: 600,
            cursor: isLoading || !value.trim() ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 140,
            justifyContent: 'center',
          }}
        >
          {isLoading ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                ⟳
              </motion.span>
              Generating...
            </>
          ) : (
            <>
              🧬 Generate
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};

const SelectedVariantPanel: React.FC<{
  variantId: string;
  onIterate: () => void;
  onExport: () => void;
  isIterating: boolean;
}> = ({ variantId, onIterate, onExport, isIterating }) => (
  <motion.div
    initial={{ y: 100, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: 100, opacity: 0 }}
    style={{
      position: 'absolute',
      bottom: 90,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: 12,
      padding: 16,
      background: 'rgba(0,0,0,0.9)',
      borderRadius: 16,
      border: `1px solid ${BWH_CONSTANTS.COLORS.PRIMARY}`,
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      zIndex: 100,
    }}
  >
    <span
      style={{
        color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY,
        fontSize: 13,
        alignSelf: 'center',
      }}
    >
      Variant selected
    </span>
    <motion.button
      onClick={onIterate}
      disabled={isIterating}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      style={{
        padding: '10px 20px',
        background: 'rgba(139, 92, 246, 0.2)',
        border: '1px solid rgba(139, 92, 246, 0.5)',
        borderRadius: 10,
        color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
        fontSize: 14,
        fontWeight: 500,
        cursor: isIterating ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}
    >
      🔄 Iterate
    </motion.button>
    <motion.button
      onClick={onExport}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      style={{
        padding: '10px 20px',
        background: BWH_CONSTANTS.GRADIENTS.BUTTON,
        border: 'none',
        borderRadius: 10,
        color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY,
        fontSize: 14,
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}
    >
      ✓ Use This
    </motion.button>
  </motion.div>
);

// ============================================================================
// Main Component
// ============================================================================

export const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useBWHAuth();
  
  // Local state for selected variant (track separately from hook's bestVariant)
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  
  // Generation state from hook - requires userId
  const userId = user?.id || 'anonymous';
  const {
    population,
    bestVariant,
    isGenerating,
    progress,
    phase,
    error,
    startGeneration,
    selectVariant: hookSelectVariant,
    generationId, // Need to expose this from useGeneration
  } = useGeneration(userId);

  // Evolution stream hook for SSE updates
  const {
    variations: streamVariations,
    progress: streamProgress,
    phase: streamPhase,
    status: streamStatus,
    isComplete: streamComplete,
    messages: evolutionMessages,
    error: streamError,
    startStream,
    stopStream,
  } = useEvolutionStream();

  // Convert population (GeneticVariant[]) to Variant[] format
  const convertedPopulation: Variant[] = useMemo(() => 
    population.map((gv, i) => toDisplayVariant(gv, i)), 
    [population]
  );

  // Use stream variations if available, otherwise fall back to converted population
  const displayVariations: Variant[] = useMemo(() => 
    streamVariations.length > 0 ? streamVariations : convertedPopulation,
    [streamVariations, convertedPopulation]
  );

  const displayProgress = streamProgress > 0 ? streamProgress : progress;
  const displayPhase = streamPhase || phase;
  const displayError = streamError || error;

  // Local state
  const [prompt, setPrompt] = useState('');
  const [projectName, setProjectName] = useState('');
  const [isIterating, setIsIterating] = useState(false);
  
  // TODO: Fetch from Supabase bwh_credits table
  const credits = 100;

  // NO auth redirect - allow anonymous access
  // Authentication is optional for now (friction-free)
  // React.useEffect(() => {
  //   if (!authLoading && !user) {
  //     navigate(BWH_CONSTANTS.ROUTES.LOGIN);
  //   }
  // }, [authLoading, user, navigate]);

  // Start SSE stream when we have a generationId
  useEffect(() => {
    if (generationId && isGenerating) {
      console.log('[EditorPage] Starting evolution stream for:', generationId);
      startStream(generationId);
    }
    
    // Cleanup when generation stops or component unmounts
    return () => {
      if (!isGenerating) {
        stopStream();
      }
    };
  }, [generationId, isGenerating, startStream, stopStream]);

  // Handle generate button click
  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isGenerating) return;
    
    // Set project name from first prompt
    if (!projectName) {
      const name = prompt.slice(0, 40) + (prompt.length > 40 ? '...' : '');
      setProjectName(name);
    }

    // Start generation - the useEffect above will auto-start the SSE stream
    await startGeneration(prompt, {});
  }, [prompt, isGenerating, startGeneration, projectName]);

  // Handle variant selection from canvas
  const handleSelectVariant = useCallback((variantId: string) => {
    setSelectedVariantId(variantId);
    hookSelectVariant(variantId);
  }, [hookSelectVariant]);

  // Handle variant selection from GeneticSelector (bottom panel)
  const handleSelectorSelect = useCallback((variant: Variant) => {
    setSelectedVariantId(variant.id);
    hookSelectVariant(variant.id);
  }, [hookSelectVariant]);

  // Handle iterate on selected variant
  const handleIterate = useCallback(async () => {
    if (!selectedVariantId || isIterating) return;
    
    setIsIterating(true);
    // TODO: Call iterate API with refinement prompt
    setTimeout(() => {
      setIsIterating(false);
    }, 2000);
  }, [selectedVariantId, isIterating]);

  // Handle export/use selected variant
  const handleExport = useCallback(() => {
    if (!selectedVariantId) return;
    
    const selectedVariant = population.find(v => v.id === selectedVariantId);
    if (selectedVariant) {
      // TODO: Navigate to project view or export
      console.log('Exporting variant:', selectedVariant);
      navigate(`${BWH_CONSTANTS.ROUTES.PREVIEW}?variant=${selectedVariantId}`);
    }
  }, [selectedVariantId, population, navigate]);

  // Handle back navigation
  const handleBack = useCallback(() => {
    navigate(BWH_CONSTANTS.ROUTES.DASHBOARD);
  }, [navigate]);

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: BWH_CONSTANTS.COLORS.BACKGROUND,
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{ fontSize: 32 }}
        >
          ⟳
        </motion.div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: BWH_CONSTANTS.COLORS.BACKGROUND,
      }}
    >
      {/* Header */}
      <Header credits={credits} onBack={handleBack} projectName={projectName} />

      {/* Error Banner */}
      <AnimatePresence>
        {displayError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              padding: '12px 24px',
              background: 'rgba(239, 68, 68, 0.15)',
              borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              fontSize: 14,
              textAlign: 'center',
            }}
          >
            ⚠️ {displayError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase/Status Banner - Shows during generation */}
      <AnimatePresence>
        {isGenerating && displayPhase && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              padding: '12px 24px',
              background: 'rgba(139, 92, 246, 0.15)',
              borderBottom: '1px solid rgba(139, 92, 246, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              style={{ fontSize: 16 }}
            >
              🧬
            </motion.span>
            <span style={{ color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY, fontSize: 14 }}>
              {displayPhase.charAt(0).toUpperCase() + displayPhase.slice(1)}
            </span>
            {displayProgress > 0 && (
              <span style={{ color: BWH_CONSTANTS.COLORS.TEXT_SECONDARY, fontSize: 13 }}>
                ({Math.round(displayProgress)}%)
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas Area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', paddingBottom: displayVariations.length > 0 ? 160 : 0 }}>
        <GeneticCanvas
          population={population}
          selectedVariantId={selectedVariantId}
          onSelectVariant={handleSelectVariant}
          isGenerating={isGenerating}
          progress={displayProgress}
          phase={displayPhase}
        />

        {/* Selected Variant Actions */}
        <AnimatePresence>
          {selectedVariantId && !isGenerating && (
            <SelectedVariantPanel
              variantId={selectedVariantId}
              onIterate={handleIterate}
              onExport={handleExport}
              isIterating={isIterating}
            />
          )}
        </AnimatePresence>
      </div>

      {/* GeneticSelector - Bottom Panel showing 4 variations */}
      <GeneticSelector
        variants={displayVariations}
        onSelect={handleSelectorSelect}
        selectedId={selectedVariantId}
        isLoading={isGenerating && displayVariations.length === 0}
      />

      {/* Prompt Input Bar */}
      <PromptInput
        value={prompt}
        onChange={setPrompt}
        onSubmit={handleGenerate}
        isLoading={isGenerating}
        placeholder={
          displayVariations.length > 0
            ? "Refine your design... (e.g., 'Make the hero section more modern')"
            : undefined
        }
      />
    </div>
  );
};

export default EditorPage;
