import json
import threading
from typing import Any


class SharedMemory:
    """Thread-safe key-value store shared across all agents in the pipeline."""

    def __init__(self) -> None:
        self._store: dict[str, Any] = {}
        self._lock = threading.Lock()

    def write(self, key: str, value: Any) -> None:
        with self._lock:
            self._store[key] = value

    def read(self, key: str, default: Any = None) -> Any:
        with self._lock:
            return self._store.get(key, default)

    def read_all(self) -> dict[str, Any]:
        with self._lock:
            return dict(self._store)

    def snapshot(self) -> str:
        """Return a JSON-serialized snapshot of all stored values for prompt injection."""
        with self._lock:
            return json.dumps(self._store, indent=2, default=str)

    def clear(self) -> None:
        with self._lock:
            self._store.clear()
