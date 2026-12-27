"""Render resource placeholders locally; never activates or uploads workflows."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOKEN = re.compile(r'__([A-Z][A-Z0-9_]+)__')

def render(config_path, output_dir):
    config = json.loads(config_path.read_text(encoding='utf-8'))
    sources = list((ROOT/'workflows').rglob('*.json'))
    required = set().union(*(set(TOKEN.findall(p.read_text(encoding='utf-8'))) for p in sources))
    missing = [k for k in sorted(required) if not isinstance(config.get(k), (str, int)) or not str(config[k]).strip() or str(config[k]).startswith('YOUR_')]
    if missing:
        raise ValueError('Configure resource IDs first: '+', '.join(missing))
    for key in required:
        value = str(config[key])
        if not re.fullmatch(r'[A-Za-z0-9_-]+', value):
            raise ValueError(f'Invalid resource ID: {key}')
        if key in ('INPUT_SHEET_ID', 'OUTPUT_SHEET_ID') and not value.isdigit():
            raise ValueError(f'Tab ID must be numeric: {key}')
    for source in sources:
        raw = source.read_text(encoding='utf-8')
        for key in required:
            # JSON-escape scalar replacements even when used inside expressions.
            replacement = json.dumps(str(config[key]), ensure_ascii=False)[1:-1]
            raw = raw.replace('__'+key+'__', replacement)
        data = json.loads(raw)
        data['active'] = False
        target = output_dir/source.relative_to(ROOT/'workflows')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    return len(sources)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--output-dir', type=Path, default=ROOT/'build')
    args = parser.parse_args()
    try:
        count = render(args.config, args.output_dir)
    except (ValueError, OSError) as exc:
        parser.exit(1, str(exc)+'\n')
    print(f'Rendered {count} inactive workflows in {args.output_dir}')
