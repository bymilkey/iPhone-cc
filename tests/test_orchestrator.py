from unittest.mock import MagicMock

import pytest

from pipeline.memory import SharedMemory
from pipeline.orchestrator import OrchestratorAgent


def _make_registry(worker_names=None):
    registry = MagicMock()
    registry.list_workers.return_value = worker_names or ["calculator", "summarizer"]
    worker = MagicMock()
    worker.run.return_value = "worker result"
    registry.get_worker.return_value = worker
    return registry


def _make_orchestrator(client, registry=None, memory=None):
    return OrchestratorAgent(
        model="claude-opus-4-6",
        system_prompt="You are an orchestrator.",
        max_tokens=4096,
        max_iterations=5,
        client=client,
        registry=registry or _make_registry(),
        memory=memory or SharedMemory(),
        use_thinking=False,
    )


def test_run_returns_final_text():
    end_block = MagicMock()
    end_block.type = "text"
    end_block.text = "Here is the final answer."

    response = MagicMock()
    response.stop_reason = "end_turn"
    response.content = [end_block]

    client = MagicMock()
    client.messages.create.return_value = response

    orch = _make_orchestrator(client)
    result = orch.run("What is 6 * 7?")
    assert result == "Here is the final answer."


def test_run_delegates_to_worker():
    delegate_block = MagicMock()
    delegate_block.type = "tool_use"
    delegate_block.name = "delegate_to_worker"
    delegate_block.id = "tu_001"
    delegate_block.input = {"worker_name": "calculator", "task": "Calculate 6 * 7"}

    end_block = MagicMock()
    end_block.type = "text"
    end_block.text = "The answer is 42."

    tool_use_response = MagicMock()
    tool_use_response.stop_reason = "tool_use"
    tool_use_response.content = [delegate_block]

    end_response = MagicMock()
    end_response.stop_reason = "end_turn"
    end_response.content = [end_block]

    client = MagicMock()
    client.messages.create.side_effect = [tool_use_response, end_response]

    registry = _make_registry()
    orch = _make_orchestrator(client, registry=registry)
    result = orch.run("What is 6 * 7?")

    assert result == "The answer is 42."
    registry.get_worker.assert_called_once_with("calculator")
    registry.get_worker.return_value.run.assert_called_once_with("Calculate 6 * 7")
