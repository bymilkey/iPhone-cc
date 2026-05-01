import threading

import pytest

from pipeline.memory import SharedMemory


def test_write_and_read():
    mem = SharedMemory()
    mem.write("key", "value")
    assert mem.read("key") == "value"


def test_read_default():
    mem = SharedMemory()
    assert mem.read("missing", default="fallback") == "fallback"


def test_read_all():
    mem = SharedMemory()
    mem.write("a", 1)
    mem.write("b", 2)
    assert mem.read_all() == {"a": 1, "b": 2}


def test_snapshot_is_json():
    import json

    mem = SharedMemory()
    mem.write("result", "hello")
    snapshot = mem.snapshot()
    parsed = json.loads(snapshot)
    assert parsed["result"] == "hello"


def test_clear():
    mem = SharedMemory()
    mem.write("x", 42)
    mem.clear()
    assert mem.read_all() == {}


def test_thread_safety():
    mem = SharedMemory()
    errors = []

    def writer(n: int) -> None:
        try:
            for i in range(100):
                mem.write(f"key_{n}_{i}", i)
        except Exception as e:
            errors.append(e)

    threads = [threading.Thread(target=writer, args=(n,)) for n in range(10)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert not errors
