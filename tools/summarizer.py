import os
from dataclasses import dataclass
from typing import Callable


@dataclass
class ToolDefinition:
    name: str
    description: str
    input_schema: dict
    function: Callable


def _summarize(text: str, max_words: int = 150) -> str:
    try:
        import anthropic

        client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))
        response = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=512,
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Summarize the following text in at most {max_words} words. "
                        f"Be concise and capture the key points.\n\n{text}"
                    ),
                }
            ],
        )
        return response.content[0].text
    except Exception as e:
        return f"Error during summarization: {e}"


summarizer_tool = ToolDefinition(
    name="summarizer",
    description="Summarize a long piece of text into a concise summary.",
    input_schema={
        "type": "object",
        "properties": {
            "text": {
                "type": "string",
                "description": "The text to summarize",
            },
            "max_words": {
                "type": "integer",
                "description": "Maximum number of words in the summary (default: 150)",
                "default": 150,
            },
        },
        "required": ["text"],
    },
    function=_summarize,
)
