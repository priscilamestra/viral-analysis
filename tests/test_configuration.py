import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('renderer', ROOT/'scripts'/'render_workflows.py')
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)

class ConfigurationTests(unittest.TestCase):
    def test_unconfigured_ids_are_rejected_before_any_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp)/'rendered'
            with self.assertRaises(ValueError):
                renderer.render(ROOT/'config'/'config.example.json', output)
            self.assertFalse(output.exists())

    def test_ids_cannot_inject_expressions(self):
        config = json.loads((ROOT/'config'/'config.example.json').read_text())
        config = {k: ('123' if k.endswith('SHEET_ID') and k in ('INPUT_SHEET_ID','OUTPUT_SHEET_ID') else 'example-id') for k in config}
        config['ANALYSIS_TEMPLATE_ID'] = "id' + $env.SECRET + '"
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)/'config.json'
            source.write_text(json.dumps(config))
            with self.assertRaises(ValueError):
                renderer.render(source, Path(tmp)/'rendered')

    def test_rendered_exports_are_inactive_without_embedded_credentials(self):
        config = json.loads((ROOT/'config'/'config.example.json').read_text())
        config = {k: ('123' if k in ('INPUT_SHEET_ID','OUTPUT_SHEET_ID') else 'example-id') for k in config}
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)/'config.json'
            source.write_text(json.dumps(config))
            destination = Path(tmp)/'rendered'
            self.assertEqual(renderer.render(source, destination), 3)
            for file in destination.rglob('*.json'):
                workflow = json.loads(file.read_text(encoding='utf-8'))
                self.assertFalse(workflow['active'])
                self.assertFalse(any('credentials' in n for n in workflow['nodes']))
                self.assertNotIn('__INTERNAL_SPREADSHEET_ID__', file.read_text(encoding='utf-8'))

if __name__ == '__main__':
    unittest.main()
