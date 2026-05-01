from __future__ import annotations

import json
from typing import TYPE_CHECKING

import anthropic

if TYPE_CHECKING:
    from pipeline.memory import SharedMemory
    from tools import ToolDefinition


class WorkerAgent:
    """Specialized agent that executes a single task using a tool-use loop."""

    def __init__(
        self,
        name: str,
        model: str,
        system_prompt: str,
        tools: list[ToolDefinition],
        max_tokens: int,
        max_iterations: int,
        client: anthropic.Anthropic,
        memory: SharedMemory,
    ) -> None:
        self.name = name
        self.model = model
        self.system_prompt = system_prompt
        self.tools = tools
        self.max_tokens = max_tokens
        self.max_iterations = max_iterations
        self.client = client
        self.memory = memory
        self._tool_map = {t.name: t for t in tools}

    def run(self, task: str) -> str:
        """Execute a task using the Anthropic tool-use loop. Returns the final text response."""
        messages: list[dict] = [{"role": "user", "content": task}]
        tools_schema = [self._to_anthropic_tool(t) for t in self.tools]

        for _ in range(self.max_iterations):
            kwargs: dict = dict(
                model=self.model,
                max_tokens=self.max_tokens,
                system=self.system_prompt,
                messages=messages,
            )
            if tools_schema:
                kwargs["tools"] = tools_schema

            response = self.client.messages.create(**kwargs)

            if response.stop_reason == "end_turn":
                result = self._extract_text(response)
                self.memory.write(f"{self.name}_result", result)
                return result

            if response.stop_reason == "tool_use":
                messages.append({"role": "assistant", "content": response.content})
                tool_results = []
                for block in response.content:
                    if block.type == "tool_use":
                        output = self._dispatch_tool(block.name, block.input)
                        tool_results.append(
                            {
                                "type": "tool_result",
                                "tool_use_id": block.id,
                                "content": output,
                            }
                        )
                messages.append({"role": "user", "content": tool_results})
                continue

            # Unexpected stop reason — return whatever text we have
            result = self._extract_text(response)
            self.memory.write(f"{self.name}_result", result)
            return result

        result = f"[{self.name}] Reached max iterations without a final answer."
        self.memory.write(f"{self.name}_result", result)
        return result

    def _dispatch_tool(self, name: str, input_: dict) -> str:
        tool = self._tool_map.get(name)
        if not tool:
            return f"Error: unknown tool '{name}'"
        try:
            result = tool.function(**input_)
            return result if isinstance(result, str) else json.dumps(result, default=str)
        except Exception as e:
            return f"Error executing {name}: {e}"

    @staticmethod
    def _extract_text(response: anthropic.types.Message) -> str:
        for block in response.content:
            if hasattr(block, "text"):
                return block.text
        return ""

    @staticmethod
    def _to_anthropic_tool(t: ToolDefinition) -> dict:
        return {
            "name": t.name,
            "description": t.description,
            "input_schema": t.input_schema,
        }
