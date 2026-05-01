from unittest.mock import MagicMock, patch

import pytest

from pipeline.memory import SharedMemory
from pipeline.worker import WorkerAgent
from tools import ToolDefinition


def _make_mock_client(stop_reason: str = "end_turn", text: str = "done"):
    """Build a minimal mock anthropic.Anthropic client."""
    mock_block = MagicMock()
    mock_block.type = "text"
    mock_block.text = text

    mock_response = MagicMock()
    mock_response.stop_reason = stop_reason
    mock_response.content = [mock_block]

    mock_client = MagicMock()
    mock_client.messages.create.return_value = mock_response
    return mock_client


def _make_worker(client=None, tools=None):
    if client is None:
        client = _make_mock_client()
    memory = SharedMemory()
    return WorkerAgent(
        name="test_worker",
        model="claude-sonnet-4-6",
        system_prompt="You are a test agent.",
        tools=tools or [],
        max_tokens=1024,
        max_iterations=3,
        client=client,
        memory=memory,
    ), memory


def test_run_end_turn():
    worker, memory = _make_worker()
    result = worker.run("Do something")
    assert result == "done"
    assert memory.read("test_worker_result") == "done"


def test_run_tool_use_then_end_turn():
    tool_fn = MagicMock(return_value="tool output")
    tool = ToolDefinition(
        name="my_tool",
        description="A test tool",
        input_schema={"type": "object", "properties": {"x": {"type": "string"}}, "required": ["x"]},
        function=tool_fn,
    )

    tool_use_block = MagicMock()
    tool_use_block.type = "tool_use"
    tool_use_block.name = "my_tool"
    tool_use_block.id = "tu_001"
    tool_use_block.input = {"x": "hello"}

    end_block = MagicMock()
    end_block.type = "text"
    end_block.text = "final answer"

    tool_use_response = MagicMock()
    tool_use_response.stop_reason = "tool_use"
    tool_use_response.content = [tool_use_block]

    end_response = MagicMock()
    end_response.stop_reason = "end_turn"
    end_response.content = [end_block]

    client = MagicMock()
    client.messages.create.side_effect = [tool_use_response, end_response]

    worker, memory = _make_worker(client=client, tools=[tool])
    result = worker.run("Use the tool")

    assert result == "final answer"
    tool_fn.assert_called_once_with(x="hello")


def test_dispatch_unknown_tool():
    worker, _ = _make_worker()
    result = worker._dispatch_tool("nonexistent", {})
    assert "unknown tool" in result


def test_max_iterations_guard():
    tool_use_block = MagicMock()
    tool_use_block.type = "tool_use"
    tool_use_block.name = "missing"
    tool_use_block.id = "tu_999"
    tool_use_block.input = {}

    response = MagicMock()
    response.stop_reason = "tool_use"
    response.content = [tool_use_block]

    client = MagicMock()
    client.messages.create.return_value = response

    worker, _ = _make_worker(client=client)
    result = worker.run("loop forever")
    assert "max iterations" in result.lower()
