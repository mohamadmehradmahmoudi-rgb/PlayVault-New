from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


class ScriptParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.attrs = {}
        self.parts = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "script":
            self.active = True
            self.attrs = dict(attrs)
            self.parts = []

    def handle_data(self, data):
        if self.active:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "script" and self.active:
            script_type = (self.attrs.get("type") or "").lower()
            if not self.attrs.get("src") and script_type in ("", "text/javascript", "application/javascript", "module"):
                code = "".join(self.parts).strip()
                if code:
                    self.scripts.append(code)
            self.active = False
            self.attrs = {}
            self.parts = []


def main():
    targets = {
        "index.html": ("pv246Heartbeat", "pv3-bubble"),
        "assistant.html": ("function renderMessage", "FUNCTION_URL"),
        "king.html": ("freshOwnerSession", "async function send(text)"),
    }
    total = 0
    with tempfile.TemporaryDirectory() as temp:
        temp_path = Path(temp)
        for filename, markers in targets.items():
            parser = ScriptParser()
            parser.feed((ROOT / filename).read_text(encoding="utf-8"))
            selected = [s for s in parser.scripts if any(marker in s for marker in markers)]
            if not selected:
                raise SystemExit(f"No target inline script found in {filename}")
            for i, script in enumerate(selected):
                path = temp_path / f"{filename.replace('.', '_')}_{i}.js"
                path.write_text(script, encoding="utf-8")
                result = subprocess.run(["node", "--check", str(path)], text=True, capture_output=True)
                if result.returncode:
                    raise SystemExit(f"JavaScript syntax failed in {filename} script {i}:\n{result.stderr}")
                total += 1
    print(f"PASS: checked {total} modified inline JavaScript blocks.")


if __name__ == "__main__":
    main()
