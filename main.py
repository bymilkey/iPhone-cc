#!/usr/bin/env python3
"""Multi-Agent Pipeline — CLI entry point."""

import argparse
import sys

from dotenv import load_dotenv


def main() -> None:
    load_dotenv()

    parser = argparse.ArgumentParser(
        description="Multi-Agent Pipeline powered by Anthropic Claude",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python main.py "Calculate 42 * 7 and summarize the result"
  python main.py "Read ./requirements.txt and summarize its contents"
  python main.py --interactive
  python main.py --config config/pipeline.yaml "Search for Python best practices"
        """,
    )
    parser.add_argument("task", nargs="?", help="Task for the pipeline to execute")
    parser.add_argument(
        "--config",
        default="config/pipeline.yaml",
        help="Path to pipeline YAML config (default: config/pipeline.yaml)",
    )
    parser.add_argument(
        "--interactive", "-i",
        action="store_true",
        help="Run in interactive REPL mode",
    )

    args = parser.parse_args()

    if not args.task and not args.interactive:
        parser.print_help()
        sys.exit(0)

    # Import here so dotenv is loaded before anthropic client is created
    from pipeline.runner import PipelineRunner

    runner = PipelineRunner(config_path=args.config)

    if args.interactive:
        print("Multi-Agent Pipeline — Interactive Mode")
        print("Type 'exit' or 'quit' to stop.\n")
        while True:
            try:
                user_input = input("You: ").strip()
            except (EOFError, KeyboardInterrupt):
                print("\nGoodbye!")
                break
            if not user_input:
                continue
            if user_input.lower() in ("exit", "quit"):
                print("Goodbye!")
                break
            print("\nPipeline: thinking...\n")
            result = runner.run(user_input)
            print(f"Pipeline: {result}\n")
    else:
        result = runner.run(args.task)
        print(result)


if __name__ == "__main__":
    main()
