"""
Population Spawner - Generates multiple code variations for evolution
Creates genetic diversity through different style variations
"""

import uuid
import asyncio
from typing import Dict, Any, List, Optional
from datetime import datetime


# Style variations for genetic diversity
VARIATION_STYLES = [
    "minimal",     # Clean, simple, less is more
    "bold",        # Strong colors, large elements, impactful
    "playful",     # Rounded, colorful, animated
    "corporate",   # Professional, structured, trustworthy
]


class PopulationSpawner:
    """
    Population Spawner creates multiple variations of code.
    Each variation has slightly different styling and structure
    to enable genetic selection of the best solution.
    """
    
    def __init__(self, coder, population_size: int = 4):
        """
        Initialize spawner with a coder agent.
        
        Args:
            coder: CoderAgent instance for generating code
            population_size: Number of variations to spawn
        """
        self.coder = coder
        self.population_size = population_size
    
    async def spawn(
        self,
        architecture: Dict[str, Any],
        previous_best: Optional[Dict[str, Any]] = None,
        generation: int = 1
    ) -> List[Dict[str, Any]]:
        """
        Spawn a population of code variations.
        
        Args:
            architecture: Architecture plan from Architect agent
            previous_best: Best variant from previous generation (for evolution)
            generation: Current generation number
            
        Returns:
            List of variant dictionaries
        """
        print(f"🧬 Spawning generation {generation} with {self.population_size} variants")
        
        # Determine styles for this generation
        styles = self._select_styles(generation, previous_best)
        
        # Spawn variants in parallel for speed
        tasks = []
        for i, style in enumerate(styles):
            tasks.append(
                self._spawn_variant(
                    architecture=architecture,
                    variation_id=i,
                    style=style,
                    generation=generation,
                    previous_best=previous_best
                )
            )
        
        # Wait for all variants to be generated
        variants = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out any failed variants
        valid_variants = []
        for v in variants:
            if isinstance(v, Exception):
                print(f"  ❌ Variant failed: {str(v)}")
            elif v is not None:
                valid_variants.append(v)
        
        print(f"  ✅ Spawned {len(valid_variants)} valid variants")
        return valid_variants
    
    async def _spawn_variant(
        self,
        architecture: Dict[str, Any],
        variation_id: int,
        style: str,
        generation: int,
        previous_best: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Spawn a single variant with the given style.
        
        Args:
            architecture: Architecture plan
            variation_id: ID for this variant
            style: Style variation (minimal, bold, etc.)
            generation: Generation number
            previous_best: Previous best for evolution hints
            
        Returns:
            Variant dictionary
        """
        print(f"  🔄 Spawning variant {variation_id} with style: {style}")
        
        try:
            variant = await self.coder.generate_variation(
                architecture=architecture,
                variation_id=variation_id,
                variation_style=style
            )
            
            # Add generation metadata
            variant["generation"] = generation
            variant["spawned_at"] = datetime.utcnow().isoformat()
            
            # If evolving from previous, note the parent
            if previous_best:
                variant["parent_id"] = previous_best.get("id")
                variant["evolved_from"] = previous_best.get("style")
            
            return variant
            
        except Exception as e:
            print(f"  ❌ Failed to spawn variant {variation_id}: {str(e)}")
            raise
    
    def _select_styles(
        self, 
        generation: int, 
        previous_best: Optional[Dict[str, Any]]
    ) -> List[str]:
        """
        Select styles for this generation.
        
        For generation 1: Use all base styles
        For later generations: Focus on successful style with mutations
        
        Args:
            generation: Current generation number
            previous_best: Best variant from previous generation
            
        Returns:
            List of style names
        """
        if generation == 1 or not previous_best:
            # First generation: try all styles
            return VARIATION_STYLES[:self.population_size]
        
        # Evolution: focus on successful style with mutations
        best_style = previous_best.get("style", "minimal")
        
        # Create mutations around the best style
        styles = [best_style]  # Keep the winner
        
        # Add complementary styles
        if best_style == "minimal":
            styles.extend(["minimal", "corporate", "bold"])
        elif best_style == "bold":
            styles.extend(["bold", "playful", "minimal"])
        elif best_style == "playful":
            styles.extend(["playful", "bold", "minimal"])
        elif best_style == "corporate":
            styles.extend(["corporate", "minimal", "bold"])
        
        return styles[:self.population_size]
    
    def calculate_diversity_score(
        self, 
        population: List[Dict[str, Any]]
    ) -> float:
        """
        Calculate how diverse the current population is.
        Higher diversity = more exploration, lower = more exploitation.
        
        Args:
            population: List of variants
            
        Returns:
            Diversity score (0-1)
        """
        if not population:
            return 0.0
        
        # Count unique styles
        styles = set(v.get("style") for v in population)
        style_diversity = len(styles) / len(VARIATION_STYLES)
        
        # Could also analyze code similarity here
        
        return style_diversity
    
    async def spawn_single(
        self,
        architecture: Dict[str, Any],
        style: str = "minimal"
    ) -> Dict[str, Any]:
        """
        Spawn a single variant (for testing or quick generation).
        
        Args:
            architecture: Architecture plan
            style: Style variation
            
        Returns:
            Single variant
        """
        return await self._spawn_variant(
            architecture=architecture,
            variation_id=0,
            style=style,
            generation=1,
            previous_best=None
        )
    
    def get_population_stats(
        self, 
        population: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Get statistics about the current population.
        
        Args:
            population: List of variants
            
        Returns:
            Statistics dictionary
        """
        if not population:
            return {"count": 0}
        
        fitness_scores = [v.get("fitness", 0) for v in population if v.get("fitness")]
        
        return {
            "count": len(population),
            "styles": [v.get("style") for v in population],
            "generations": [v.get("generation") for v in population],
            "avg_fitness": sum(fitness_scores) / len(fitness_scores) if fitness_scores else 0,
            "max_fitness": max(fitness_scores) if fitness_scores else 0,
            "min_fitness": min(fitness_scores) if fitness_scores else 0,
            "diversity": self.calculate_diversity_score(population)
        }
