from __future__ import annotations

import os

import anthropic
import yaml

from config import models as model_cfg
from config.prompts import ORCHESTRATOR_SYSTEM
from pipeline.memory import SharedMemory
from pipeline.orchestrator import OrchestratorAgent
from pipeline.registry import WorkerRegistry

_DEFAULT_CONFIG_PATH = "config/pipeline.yaml"


class PipelineRunner:
    """Top-level facade that wires together all pipeline components."""

    def __init__(self, config_path: str = _DEFAULT_CONFIG_PATH) -> None:
        with open(config_path) as f:
            self._config = yaml.safe_load(f)

        self._client = anthropic.Anthropic(
            api_key=os.environ.get("ANTHROPIC_API_KEY")
        )
        self._memory = SharedMemory()

        workers_cfg = self._config.get("workers", {})
        pipeline_cfg = self._config.get("pipeline", {})
        max_iterations = pipeline_cfg.get("max_worker_iterations", model_cfg.MAX_WORKER_ITERATIONS)

        self._registry = WorkerRegistry(
            workers_config=workers_cfg,
            client=self._client,
            memory=self._memory,
            max_iterations=max_iterations,
        )

        orch_cfg = self._config.get("orchestrator", {})
        orch_model = orch_cfg.get("model", model_cfg.ORCHESTRATOR_MODEL)
        orch_max_tokens = orch_cfg.get("max_tokens", model_cfg.MAX_TOKENS_ORCHESTRATOR)
        orch_system = orch_cfg.get("system_prompt") or ORCHESTRATOR_SYSTEM
        orch_thinking = orch_cfg.get("thinking", "adaptive") != "disabled"
        orch_max_iter = pipeline_cfg.get("max_orchestrator_iterations", 10)

        self._orchestrator = OrchestratorAgent(
            model=orch_model,
            system_prompt=orch_system,
            max_tokens=orch_max_tokens,
            max_iterations=orch_max_iter,
            client=self._client,
            registry=self._registry,
            memory=self._memory,
            use_thinking=orch_thinking,
        )

    def run(self, user_input: str) -> str:
        """Execute the pipeline for a given user input. Returns the final answer."""
        self._memory.clear()
        return self._orchestrator.run(user_input)
