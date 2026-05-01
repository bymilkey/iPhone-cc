from dataclasses import dataclass
from typing import Callable


@dataclass
class ToolDefinition:
    name: str
    description: str
    input_schema: dict
    function: Callable


def _web_search(query: str) -> str:
    # Placeholder — replace with a real search API (e.g. Brave, Serper, Tavily)
    return (
        f"[Simulated search results for: '{query}']\n\n"
        "Result 1: Example article about the topic with relevant information.\n"
        "Result 2: Another source providing additional context and details.\n"
        "Result 3: Official documentation or authoritative reference.\n\n"
        "Note: This is a placeholder. Connect a real search API for live results."
    )


web_search_tool = ToolDefinition(
    name="web_search",
    description="Search the web for information on a given query. Returns relevant results.",
    input_schema={
        "type": "object",
        "properties": {
            "query": {
                "type": "string",
                "description": "The search query to look up",
            }
        },
        "required": ["query"],
    },
    function=_web_search,
)
