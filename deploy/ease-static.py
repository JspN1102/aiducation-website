"""Build only the EASE Fund site's public files, served directly at /."""
import argparse
import hashlib
import json
from pathlib import Path
import posixpath
import re
import shutil
import subprocess
import tempfile
from urllib.parse import unquote, urlsplit

from media_config import (build_media_config, obsolete_audio_files,
                          verify_audio_groups, verify_local_assets)
from module_preloads import DYNAMIC, STATIC, render_index, uncomment
from public_school import TEXT_SUFFIXES, is_authoring_file

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / 'maanshan'
PAGES = {'index.html', 'agreement.html', 'credits.html', 'teacher-demo.html'}
SKIP = {
    'school-badge.webp', 'school-badge-login.webp',
    'teacher-learning-reset.mjs', 'research-client.mjs', 'study-design.mjs',
    'answer-outbox.mjs', 'persistent-queue.mjs', 'learning-snapshot.mjs', 'recording-library.mjs', 'showcase.mjs',
    'pet-garden.mjs', 'pet-garden.css', 'weekly-report.mjs', 'weekly-report.css',
    'media/shishi/model.glb', 'media/shishi/guide-v2.glb',
    'media/challenges/sound-pod-v1.glb',
}
STATIC_TYPES = TEXT_SUFFIXES | {'.mp3', '.mp4', '.m4a', '.glb', '.svg', '.webp',
                                '.woff2', '.jpg', '.png', '.txt'}
# Match a new local URL, never a path inside an existing COS URL.
LOCAL = re.compile(r'''(["'\x60]|url\(\s*)/(?:maanshan|school)/''')
LINK = re.compile(r'''(?:href|src|poster)\s*=\s*["']([^"']+)["']''', re.I)
CSS_URL = re.compile(r'''url\(\s*['"]?([^)'" ]+)''', re.I)
FORBIDDEN = re.compile(r'馬鞍山|马鞍山|靈糧小學|網站後台|school-badge[^"\' ]*\.webp|'
                       r'teacher\.html|/api/(?:teacher-analytics|research-events|site-admin|school-recordings)|'
                       r'parent-guide-|香港教育大學倫理委員會|使用學校帳戶')


def read(path):
    return path.read_text(encoding='utf-8-sig')


def prepare(name, text):
    if name.startswith('media/pets/text-'):
        # The exhibition uses only attributed verses. Leave adoption instructions
        # and the school's mystery draw out of the public catalogue.
        pets = {key: {field: item[field] for field in ('name', 'verse', 'source')}
                for key, item in json.loads(text)['pets'].items() if key != 'mystery'}
        return json.dumps({'pets': pets}, ensure_ascii=False)
    text = LOCAL.sub(lambda match: match[1] + '/', text)
    for prefix in (r'/^\/maanshan\/', r'/^\/school\/'):
        text = text.replace(prefix, r'/^\/')
    if name == 'media-videos.mjs':
        text = re.sub(r'^.*?/media/guide/.*\n', '', text, flags=re.M)
    if name.endswith('.css'):
        # Drop obsolete school-specific rules and design notes from the shared bundle.
        text = re.sub(r'/\*(?:(?!\*/).)*馬鞍山.*?\*/', '', text, flags=re.S)
        text = re.sub(r'^.*?\.school-badge\s*\{.*\n', '', text, flags=re.M)
    return text


def sources(omit):
    tracked = subprocess.check_output(['git', 'ls-files', '-z', '--', 'maanshan/'], cwd=ROOT)
    paths = {name for name in tracked.decode().split('\0') if name}
    catalogue = re.search(r'media/pets/text-\d{8}[a-z]*\.json', read(WEB / 'ease-pets.mjs'))[0]
    paths.add('maanshan/' + catalogue)
    # Pending new files outside the demonstration prefix are never published.
    paths.update(file.relative_to(ROOT).as_posix() for file in WEB.glob('ease-*') if file.is_file())
    paths.update(file.relative_to(ROOT).as_posix() for directory in WEB.glob('ease-*')
                 if directory.is_dir() for file in directory.rglob('*') if file.is_file())
    for relative in sorted(paths - omit):
        name = relative.removeprefix('maanshan/')
        path = WEB / name
        suffix = path.suffix.lower()
        if (name.startswith('media/pets/') and name != catalogue and
                not re.fullmatch(r'(?:bg-[a-z]+|[a-z]+-(?:baby0|idle|click))-\d{8}[a-z]*\.webp', path.name)):
            continue
        if (suffix not in STATIC_TYPES or name in SKIP or is_authoring_file(relative)
                or name.startswith('media/guide/') or name.endswith('/recital.mp4')
                or any(part.startswith('.') for part in Path(name).parts)
                or (suffix == '.html' and name not in PAGES)
                or (suffix == '.txt' and not name.startswith('vendor/licenses/'))):
            continue
        if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(WEB):
            raise RuntimeError('Unexpected public input: ' + relative)
        yield name, path


def verify_links(files, content):
    def require(parent, value):
        parsed = urlsplit(value)
        if parsed.scheme or parsed.netloc or not parsed.path:
            return
        name = posixpath.normpath(posixpath.join(posixpath.dirname(parent), unquote(parsed.path)))
        name = name.lstrip('/')
        if name not in {'', '.'} and name not in files:
            raise RuntimeError(f'{parent} refers to a missing file: {value}')

    for name, text in content.items():
        if match := FORBIDDEN.search(text):
            raise RuntimeError('Unexpected school content in ' + name + ': ' + match[0])
        if name in PAGES:
            for link in LINK.findall(text):
                require(name, link)
        if name in PAGES or name.endswith('.css'):
            for link in CSS_URL.findall(text):
                require(name, link)
        if name.endswith(('.mjs', '.js')) and not name.startswith('vendor/'):
            source = uncomment(text)
            for specifier in STATIC.findall(source) + DYNAMIC.findall(source):
                require(name, specifier)
            for link in re.findall(r'''["']((?:\./|/)?(?:media|vendor|img|ease-brand)/[\w./-]+\.[a-z0-9]{2,5})(?:\?[^'"]*)?['"]''', source):
                require('index.html', link)
    for name in PAGES | {'recovery-sw.js', 'ease-pets.mjs', 'ease-pets.css', 'ease-pets-thumbs.webp',
                         'ease-brand.css', 'teacher-dashboard.mjs', 'teacher-dashboard.css'}:
        require('index.html', name)
    for marker, file in [('ease-pets.mjs', 'app.js'), ('teacher-demo.html', 'app.js'),
                         ('demo-data', 'teacher-dashboard.mjs'), ('ease-brand/', 'index.html')]:
        if marker not in content[file]:
            raise RuntimeError(f'Missing EASE integration in {file}: {marker}')


def verify_assets(folder, files, content, config):
    for name in ('ease-guide/intro-v1.mp4', 'ease-guide/cover.webp'):
        if not files.get(name):
            raise RuntimeError('Missing introduction media: ' + name)
    dual = {}
    for kind in ('videos', 'images', 'fonts', 'models', 'audio'):
        for asset in config[kind]:
            name = asset['source'].removeprefix('/maanshan/')
            if name.startswith('media/guide/'):
                continue
            if files.get(name) != asset['bytes']:
                raise RuntimeError('Incomplete local media route: ' + name)
            local, remote = '/' + name, asset['destination']
            if kind == 'audio':
                local, remote = [path.rsplit('/', 1)[0] + '/' for path in (local, remote)]
            if f'"{local}": "{remote}"' not in content[f'media-{kind}.mjs']:
                raise RuntimeError('Incorrect COS or local path: ' + name)
            dual[name] = asset['destination']
    manifest = json.loads(content['pack-manifest.json'])
    for item in manifest['assets']:
        name = item['path']
        if (files.get(name) != item['bytes'] or dual.get(name) != item['remote']
                or hashlib.sha256((folder / name).read_bytes()).hexdigest() != item['sha256']):
            raise RuntimeError('Invalid pack item: ' + name)
    poems = [poem for file in ('poems.json', 'poems-preview.json', 'poems-round3.json')
             for poem in json.loads(content[file])['poems']]
    if {p['id'] for p in poems} != set(range(1, 25)):
        raise RuntimeError('Expected all 24 poems')
    for poem in poems:
        if poem['animation']['src'] not in dual or poem['animation']['poster'] not in files:
            raise RuntimeError('Incomplete poem: ' + poem['slug'])
    pets = json.loads(next(text for name, text in content.items() if name.startswith('media/pets/text-')))['pets']
    if len(pets) != 15 or any(len(pet['verse']) != 2 or not pet['source'] for pet in pets.values()):
        raise RuntimeError('Expected 15 works with verse and attribution')
    for pet in pets:
        for prefix in ('bg-' + pet, pet + '-baby0', pet + '-idle', pet + '-click'):
            if not any(name.startswith('media/pets/' + prefix + '-') for name in files):
                raise RuntimeError('Missing gallery image: ' + prefix)
    return {'poems': len(poems), 'pets': len(pets), 'packItems': len(manifest['assets']),
            'dualRouteAssets': len(dual)}


def build(folder):
    media = json.loads(read(ROOT / 'deploy/media-manifest.json'))
    verify_local_assets(ROOT, media)
    verify_audio_groups(ROOT, media)
    config = build_media_config(media)
    omit = set(config['excludedFiles']) | obsolete_audio_files(ROOT)
    files, content = {}, {}
    for name, source in sources(omit):
        target = folder / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix in TEXT_SUFFIXES:
            content[name] = prepare(name, read(source))
            target.write_text(content[name], encoding='utf-8', newline='')
        else:
            shutil.copyfile(source, target)
        files[name] = target.stat().st_size
    index = folder / 'index.html'
    content['index.html'] = render_index(folder, content['index.html'])
    index.write_text(content['index.html'], encoding='utf-8', newline='')
    files['index.html'] = index.stat().st_size
    verify_links(files, content)
    stats = verify_assets(folder, files, content, config)
    return {**stats, 'files': len(files), 'bytes': sum(files.values()),
            'preloads': content['index.html'].count('rel="modulepreload"')}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--destination', type=Path, required=True)
    target = parser.parse_args().destination.resolve()
    if target.is_relative_to(ROOT) or target.exists():
        parser.error('Use a new destination outside the checkout.')
    target.parent.mkdir(parents=True, exist_ok=True)
    # A partial package is never mistaken for a publishable directory.
    with tempfile.TemporaryDirectory(prefix='ease-stage-', dir=target.parent) as temp:
        stage = Path(temp) / 'public'
        stats = build(stage)
        stage.rename(target)
    print(json.dumps({'destination': str(target), **stats}))


if __name__ == '__main__':
    main()
