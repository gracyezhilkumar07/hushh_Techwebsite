"""
Evolutionary Selector - Selects best variants for next generation
Implements genetic selection algorithms
"""

import random
from typing import Dict, Any, List, Optional


class EvolutionarySelector:
    """
    Evolutionary Selector chooses the best variants to survive
    and seed the next generation of code evolution.
    """
    
    def __init__(self, elitism_rate: float = 0.25):
        """
        Initialize selector.
        
        Args:
            elitism_rate: Fraction of top performers to keep unchanged
        """
        self.elitism_rate = elitism_rate
    
    def select_best(self, population: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """
        Select the single best variant from population.
        
        Args:
            population: List of variants with fitness scores
            
        Returns:
            Best variant or None
        """
        if not population:
            return None
        
        # Sort by fitness descending
        sorted_pop = sorted(
            population, 
            key=lambda v: v.get("fitness", 0), 
            reverse=True
        )
        
        return sorted_pop[0]
    
    def select_parents(
        self, 
        population: List[Dict[str, Any]], 
        count: int = 2
    ) -> List[Dict[str, Any]]:
        """
        Select parent variants for next generation.
        Uses tournament selection with elitism.
        
        Args:
            population: List of variants
            count: Number of parents to select
            
        Returns:
            List of selected parent variants
        """
        if not population:
            return []
        
        if len(population) <= count:
            return population
        
        # Elitism: always keep top performers
        sorted_pop = sorted(
            population,
            key=lambda v: v.get("fitness", 0),
            reverse=True
        )
        
        elite_count = max(1, int(len(population) * self.elitism_rate))
        elites = sorted_pop[:elite_count]
        
        # Fill remaining with tournament selection
        selected = list(elites)
        
        while len(selected) < count:
            # Tournament selection
            tournament_size = min(3, len(population))
            tournament = random.sample(population, tournament_size)
            winner = max(tournament, key=lambda v: v.get("fitness", 0))
            
            if winner not in selected:
                selected.append(winner)
        
        return selected[:count]
    
    def should_continue_evolution(
        self,
        population: List[Dict[str, Any]],
        generation: int,
        max_generations: int = 3,
        fitness_threshold: float = 0.85
    ) -> bool:
        """
        Decide if evolution should continue.
        
        Args:
            population: Current population
            generation: Current generation number
            max_generations: Maximum allowed generations
            fitness_threshold: Stop if best fitness exceeds this
            
        Returns:
            True if evolution should continue
        """
        # Stop at max generations
        if generation >= max_generations:
            return False
        
        # Stop if we have a very fit variant
        best = self.select_best(population)
        if best and best.get("fitness", 0) >= fitness_threshold:
            return False
        
        return True
    
    def calculate_selection_pressure(
        self, 
        population: List[Dict[str, Any]]
    ) -> float:
        """
        Calculate selection pressure (variance in fitness).
        High pressure = lots of variation = early evolution
        Low pressure = convergence = late evolution
        
        Args:
            population: Current population
            
        Returns:
            Selection pressure (0-1)
        """
        if not population or len(population) < 2:
            return 0.0
        
        fitness_scores = [v.get("fitness", 0) for v in population]
        
        avg = sum(fitness_scores) / len(fitness_scores)
        variance = sum((f - avg) ** 2 for f in fitness_scores) / len(fitness_scores)
        
        # Normalize variance to 0-1 range
        # Higher variance = higher pressure
        return min(1.0, variance * 4)  # Scale factor
    
    def get_evolution_stats(
        self, 
        population: List[Dict[str, Any]],
        generation: int
    ) -> Dict[str, Any]:
        """
        Get comprehensive evolution statistics.
        
        Args:
            population: Current population
            generation: Current generation
            
        Returns:
            Statistics dictionary
        """
        if not population:
            return {"generation": generation, "population_size": 0}
        
        fitness_scores = [v.get("fitness", 0) for v in population]
        
        best = self.select_best(population)
        
        return {
            "generation": generation,
            "population_size": len(population),
            "best_fitness": max(fitness_scores),
            "avg_fitness": sum(fitness_scores) / len(fitness_scores),
            "min_fitness": min(fitness_scores),
            "fitness_range": max(fitness_scores) - min(fitness_scores),
            "selection_pressure": self.calculate_selection_pressure(population),
            "best_style": best.get("style") if best else None,
            "styles_distribution": self._count_styles(population),
            "converged": self.calculate_selection_pressure(population) < 0.1
        }
    
    def _count_styles(self, population: List[Dict[str, Any]]) -> Dict[str, int]:
        """Count variants by style"""
        counts = {}
        for v in population:
            style = v.get("style", "unknown")
            counts[style] = counts.get(style, 0) + 1
        return counts
    
    def rank_population(
        self, 
        population: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Rank entire population by fitness with rankings.
        
        Args:
            population: List of variants
            
        Returns:
            Ranked population with rank field added
        """
        sorted_pop = sorted(
            population,
            key=lambda v: v.get("fitness", 0),
            reverse=True
        )
        
        for i, variant in enumerate(sorted_pop):
            variant["rank"] = i + 1
            variant["percentile"] = 1 - (i / len(sorted_pop))
        
        return sorted_pop
    
    def create_next_generation_config(
        self,
        population: List[Dict[str, Any]],
        generation: int
    ) -> Dict[str, Any]:
        """
        Create configuration for next generation.
        
        Args:
            population: Current population
            generation: Current generation number
            
        Returns:
            Config for next generation spawning
        """
        best = self.select_best(population)
        pressure = self.calculate_selection_pressure(population)
        
        # Adapt mutation rate based on selection pressure
        # High pressure (early) = high mutation
        # Low pressure (convergence) = low mutation
        mutation_rate = 0.3 + (pressure * 0.5)
        
        # Determine primary style for next generation
        best_style = best.get("style", "minimal") if best else "minimal"
        
        return {
            "generation": generation + 1,
            "parent_variant": best,
            "mutation_rate": mutation_rate,
            "primary_style": best_style,
            "selection_pressure": pressure,
            "exploration_rate": pressure,  # More exploration when diverse
            "exploitation_rate": 1 - pressure  # More exploitation when converged
        }
