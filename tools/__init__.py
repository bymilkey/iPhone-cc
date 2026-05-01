from dataclasses import dataclass
from typing import Callable

from tools.calculator import calculator_tool
from tools.file_reader import file_reader_tool
from tools.summarizer import summarizer_tool
from tools.web_search import web_search_tool


@dataclass
class ToolDefinition:
    name: str
    description: str
    input_schema: dict
    function: Callable


TOOL_REGISTRY: dict[str, ToolDefinition] = {
    "web_search": ToolDefinition(
        name=web_search_tool.name,
        description=web_search_tool.description,
        input_schema=web_search_tool.input_schema,
        function=web_search_tool.function,
    ),
    "file_reader": ToolDefinition(
        name=file_reader_tool.name,
        description=file_reader_tool.description,
        input_schema=file_reader_tool.input_schema,
        function=file_reader_tool.function,
    ),
    "summarizer": ToolDefinition(
        name=summarizer_tool.name,
        description=summarizer_tool.description,
        input_schema=summarizer_tool.input_schema,
        function=summarizer_tool.function,
    ),
    "calculator": ToolDefinition(
        name=calculator_tool.name,
        description=calculator_tool.description,
        input_schema=calculator_tool.input_schema,
        function=calculator_tool.function,
    ),
}

__all__ = ["ToolDefinition", "TOOL_REGISTRY"]
