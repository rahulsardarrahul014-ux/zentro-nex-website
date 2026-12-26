from pathlib import Path

file = Path("index.html")

# Read original HTML
original = file.read_text(encoding="utf-8")

try:
    # Reverse UTF-8 mojibake (Windows-1252 -> UTF-8)
    repaired = original.encode("cp1252").decode("utf-8")
except (UnicodeEncodeError, UnicodeDecodeError) as error:
    print("ERROR: Automatic repair stopped.")
    print(error)
    print("Original index.html has NOT been changed.")
    raise SystemExit(1)

# Check whether repair actually changed anything
if repaired == original:
    print("No encoding changes detected.")
    raise SystemExit(0)

# Save repaired HTML as UTF-8
file.write_text(repaired, encoding="utf-8", newline="")

print("SUCCESS: index.html encoding repaired.")
print("Saved as UTF-8.")
