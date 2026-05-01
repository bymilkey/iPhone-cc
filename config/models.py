ORCHESTRATOR_MODEL = "claude-opus-4-6"
WORKER_MODEL = "claude-sonnet-4-6"

MAX_TOKENS_ORCHESTRATOR = 16000
MAX_TOKENS_WORKER = 4096

MAX_WORKER_ITERATIONS = 5


def get_model_for_role(role: str, config: dict | None = None) -> str:
    if config and role in config:
        return config[role].get("model", WORKER_MODEL)
    if role == "orchestrator":
        return ORCHESTRATOR_MODEL
    return WORKER_MODEL
