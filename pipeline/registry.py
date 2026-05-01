from __future__ import annotations

from typing import TYPE_CHECKING

import anthropic

from config import models as model_cfg
from config.prompts import WORKER_BASE_SYSTEM, WORKER_SYSTEM_PROMPTS
from pipeline.worker import WorkerAgent
from tools import TOOL_REGISTRY

if TYPE_CHECKING:
    from pipeline.memory import SharedMemory


class WorkerRegistry:
    """Lazily constructs and caches WorkerAgent instances from pipeline config."""

    def __init__(
        self,
        workers_config: dict,
        client: anthropic.Anthropic,
        memory: SharedMemory,
        max_iterations: int = model_cfg.MAX_WORKER_ITERATIONS,
    ) -> None:
        self._config = workers_config
        self._client = client
        self._memory = memory
        self._max_iterations = max_iterations
        self._cache: dict[str, WorkerAgent] = {}

    def get_worker(self, name: str) -> WorkerAgent:
        if name in self._cache:
            return self._cache[name]

        cfg = self._config.get(name)
        if cfg is None:
            raise KeyError(f"Unknown worker: '{name}'. Available: {self.list_workers()}")

        tool_names: list[str] = cfg.get("tools", [])
        tools = []
        for tool_name in tool_names:
            if tool_name not in TOOL_REGISTRY:
                raise KeyError(f"Tool '{tool_name}' not found in TOOL_REGISTRY")
            tools.append(TOOL_REGISTRY[tool_name])

        system_prompt = cfg.get("system_prompt") or WORKER_SYSTEM_PROMPTS.get(
            name, WORKER_BASE_SYSTEM
        )

        worker = WorkerAgent(
            name=name,
            model=cfg.get("model", model_cfg.WORKER_MODEL),
            system_prompt=system_prompt,
            tools=tools,
            max_tokens=cfg.get("max_tokens", model_cfg.MAX_TOKENS_WORKER),
            max_iterations=self._max_iterations,
            client=self._client,
            memory=self._memory,
        )
        self._cache[name] = worker
        return worker

    def list_workers(self) -> list[str]:
        return list(self._config.keys())
