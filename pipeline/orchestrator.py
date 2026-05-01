from __future__ import annotations

from typing import TYPE_CHECKING

import anthropic

from config import models as model_cfg
from config.prompts import ORCHESTRATOR_SYSTEM

if TYPE_CHECKING:
    from pipeline.memory import SharedMemory
    from pipeline.registry import WorkerRegistry


class OrchestratorAgent:
    """Coordinates worker agents to solve complex tasks via the delegate_to_worker tool."""

    def __init__(
        self,
        model: str,
        system_prompt: str,
        max_tokens: int,
        max_iterations: int,
        client: anthropic.Anthropic,
        registry: WorkerRegistry,
        memory: SharedMemory,
        use_thinking: bool = True,
    ) -> None:
        self.model = model
        self.system_prompt = system_prompt
        self.max_tokens = max_tokens
        self.max_iterations = max_iterations
        self.client = client
        self.registry = registry
        self.memory = memory
        self.use_thinking = use_thinking

    def _build_delegate_tool(self) -> dict:
        worker_names = self.registry.list_workers()
        return {
            "name": "delegate_to_worker",
            "description": (
                "Delegate a specific sub-task to a specialized worker agent. "
                "The worker will use its own tools to complete the task and return a result."
            ),
            "input_schema": {
                "type": "object",
                "properties": {
                    "worker_name": {
                        "type": "string",
                        "description": f"Name of the worker to delegate to. Available: {', '.join(worker_names)}",
                        "enum": worker_names,
                    },
                    "task": {
                        "type": "string",
                        "description": "The specific sub-task for the worker. Be precise and self-contained.",
                    },
                },
                "required": ["worker_name", "task"],
            },
        }

    def run(self, user_input: str) -> str:
        """Run the orchestration loop and return the final synthesized answer."""
        delegate_tool = self._build_delegate_tool()
        messages: list[dict] = [{"role": "user", "content": user_input}]

        kwargs: dict = dict(
            model=self.model,
            max_tokens=self.max_tokens,
            system=self.system_prompt,
            tools=[delegate_tool],
            messages=messages,
        )
        if self.use_thinking:
            kwargs["thinking"] = {"type": "enabled", "budget_tokens": 5000}

        for _ in range(self.max_iterations):
            response = self.client.messages.create(**kwargs)

            if response.stop_reason == "end_turn":
                return self._extract_text(response)

            if response.stop_reason == "tool_use":
                messages.append({"role": "assistant", "content": response.content})
                tool_results = []

                for block in response.content:
                    if block.type == "tool_use" and block.name == "delegate_to_worker":
                        worker_name = block.input.get("worker_name", "")
                        task = block.input.get("task", "")
                        try:
                            worker = self.registry.get_worker(worker_name)
                            result = worker.run(task)
                        except Exception as e:
                            result = f"Error running worker '{worker_name}': {e}"

                        tool_results.append(
                            {
                                "type": "tool_result",
                                "tool_use_id": block.id,
                                "content": result,
                            }
                        )

                messages.append({"role": "user", "content": tool_results})

                # After workers finish, inject memory snapshot for synthesis
                mem = self.memory.read_all()
                if mem and len(messages) > 2:
                    snapshot = self.memory.snapshot()
                    messages[-1]["content"].append(  # type: ignore[index]
                        {
                            "type": "text",
                            "text": f"\n\nAll worker results so far:\n{snapshot}\n\nPlease synthesize a final answer.",
                        }
                    )

                kwargs["messages"] = messages
                continue

            return self._extract_text(response)

        return "[Orchestrator] Reached max iterations without a final answer."

    @staticmethod
    def _extract_text(response: anthropic.types.Message) -> str:
        for block in response.content:
            if hasattr(block, "text"):
                return block.text
        return ""
