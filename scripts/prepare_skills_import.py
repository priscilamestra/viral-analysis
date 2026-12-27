"""Package already generated private skills for an administrator SQL import.

This is not a Book-to-Skill converter. Generate and validate skills with the
original project first. No book extraction, generation or network calls occur.
"""
import argparse
import hashlib
import json
from pathlib import Path

SKILLS = ('eyal-hooked', 'boothman-conexoes', 'mckee-story')
ROOT = Path(__file__).resolve().parents[1]

def package(skills_root, output):
    if output.resolve().is_relative_to(ROOT):
        raise ValueError('Private book-derived content must be written outside this repository')
    rows = []
    for slug in SKILLS:
        folder = skills_root/slug
        for required in ('SKILL.md', 'glossary.md', 'patterns.md', 'cheatsheet.md', 'provenance.json'):
            if not (folder/required).is_file():
                raise ValueError(f'Missing validated skill component: {slug}/{required}')
        provenance = json.loads((folder/'provenance.json').read_text(encoding='utf-8'))
        for file in sorted(folder.rglob('*.md')):
            text = file.read_text(encoding='utf-8')
            path = file.relative_to(folder).as_posix()
            rows.append({'id':slug+'/'+path,'skill':slug,'path':path,'content':text,'sha256':hashlib.sha256(text.encode()).hexdigest(),'converter_version':json.dumps(provenance.get('generator', {}), ensure_ascii=False, sort_keys=True)})
    payload = json.dumps(rows, ensure_ascii=False)
    tag = '$va_'+hashlib.sha256(payload.encode()).hexdigest()[:16]+'$'
    sql = f'''-- PRIVATE: generated book references. Run as database administrator.
insert into public.agent_skill_references(id,skill,path,content,sha256,converter_version)
select id,skill,path,content,sha256,converter_version
from jsonb_to_recordset({tag}{payload}{tag}::jsonb)
as x(id text,skill text,path text,content text,sha256 text,converter_version text)
on conflict(id) do update set content=excluded.content,sha256=excluded.sha256,
converter_version=excluded.converter_version,updated_at=now();
'''
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(sql, encoding='utf-8')
    return len(rows)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--skills-root', type=Path, default=Path.home()/'.agents'/'skills')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    try:
        count = package(args.skills_root, args.output)
    except (ValueError, OSError) as exc:
        parser.exit(1, str(exc)+'\n')
    print(f'Prepared {count} private references; import as administrator. No credentials read.')
