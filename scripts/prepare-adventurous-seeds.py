#!/usr/bin/env python3
"""Prepare the twelve approved pairs. Local files only; no hosted mutations."""
import hashlib
import json
import re
import shutil
import struct
import subprocess
import sys
import uuid
from pathlib import Path

root = Path(__file__).resolve().parent.parent
folder = Path(sys.argv[1]).resolve()
batch = 'adventurous-2026-12-07'
collection = 'bold-changes-12'
assert folder.name == batch, 'Expected the approved private review folder'
copy = json.loads((folder / 'copy-draft.json').read_text())
generation = json.loads((folder / 'generation-manifest.json').read_text())
sources = {p['id']: p for p in json.loads((folder / 'selected.json').read_text())}
expected = [str(n) for n in range(151, 163)]
assert [p['id'] for p in copy['rows']] == [p['id'] for p in generation['photos']] == expected
assert sum(bool(p['context']) for p in copy['rows']) == 8
assert copy['seed_batch'] == batch and copy['marketing_collection'] == collection and copy['marketing_candidate'] is True
copy['status'] = 'approved_by_user_for_staging_and_production'
copy['approval'] = 'Lance approved all twelve names, questions, comments, internal markers and release in the Photo seeding chat on 7 December 2026.'
approved_copy = folder / 'copy-approved.json'
approved_copy.write_text(json.dumps(copy, indent=2, ensure_ascii=False) + '\n')
digest = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
ids_path = folder / 'public-ids.json'
ids = json.loads(ids_path.read_text()) if ids_path.exists() else {p: str(uuid.uuid4()) for p in expected}
assert sorted(ids) == expected and len(set(ids.values())) == 12
ids_path.write_text(json.dumps(ids, indent=2) + '\n')
config = json.loads((root / 'wrangler.jsonc').read_text())
delivery = folder / 'delivery'
delivery.mkdir(exist_ok=True)

def size(path):
    if path.suffix == '.png':
        return struct.unpack('>II', path.read_bytes()[16:24])
    out = subprocess.check_output(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', str(path)], text=True)
    return tuple(int(re.search(key + r': (\d+)', out)[1]) for key in ['pixelWidth', 'pixelHeight'])

rows, inventory = [], []
for g, c in zip(generation['photos'], copy['rows']):
    source_id, public_id = g['id'], ids[g['id']]
    source = sources[source_id]
    assets, framing = {}, {'ratio': 0.75}
    x, y = [float(n.strip('%')) / 100 for n in g['crop_position'].split()]
    for side, key in [('original', 'original'), ('edited', 'edit')]:
        approved = folder / g[key]
        approved_hash = g['original_sha256'] if side == 'original' else g['sha256']
        assert digest(approved) == approved_hash, 'Approved file changed: ' + source_id
        width, height = size(approved)
        target = delivery / (public_id + '-' + side + ('.webp' if approved.suffix == '.png' else '.jpg'))
        if approved.suffix == '.png':
            subprocess.run(['cwebp', '-quiet', '-lossless', '-exact', '-metadata', 'all', '-m', '4', str(approved), '-o', str(target)], check=True)
            mime = 'image/webp'
        else:
            shutil.copy2(approved, target)
            mime = 'image/jpeg'
        asset_hash = digest(target)
        assets[side] = dict(path=str(target), key=f'comparisons/{public_id}/{side}-{asset_hash[:12]}{target.suffix}', sha256=asset_hash,
                            bytes=target.stat().st_size, mime=mime, width=width, height=height,
                            approved_path=str(approved), approved_sha256=approved_hash,
                            delivery_transform='lossless WebP, exact pixels, metadata retained' if approved.suffix == '.png' else 'unchanged original bytes')
        framing[side] = dict(x=x, y=y, zoom=g.get('crop_zoom', 1), width=width, height=height)
    metadata = dict(marketing_collection=collection, marketing_candidate=True,
                    source=dict(source_photo_id=source_id, source_page=source['source_page'], artist=source['artist'],
                                license=source['license'], license_url=source['license_url'],
                                subject_permission='Not verified; marketing candidate does not mean cleared for paid advertising.'),
                    copy_origin=copy['copy_origin'], generation_prompt=g['prompt'], selected_variant='v1',
                    modification_notice='Original photograph adapted with AI to show: ' + g['proposal'] + '.',
                    approved_assets={side:dict(path=a['approved_path'],sha256=a['approved_sha256']) for side,a in assets.items()},
                    delivery_assets=assets, generation_review_note=g['review_note'])
    values = dict(id=public_id, name=c['name'], change=g['proposal'], description=c['question'], context=c['context'], image='',
                  baseline='[0,0,0,0,0]', owner_id=None, status='live', framing=json.dumps(framing, separators=(',', ':')),
                  original_key=assets['original']['key'], edited_key=assets['edited']['key'], feed_limit=100,
                  moderation_status='visible', review_version=0, is_seed=1, seed_batch=batch, source_photo_id=source_id,
                  seed_metadata=json.dumps(metadata, ensure_ascii=False, separators=(',', ':')))
    rows.append(dict(values=values, assets=assets))
    inventory.append(dict(photo_number=source_id, comparison_id=public_id, name=c['name'], question=c['question'], comment=c['context'],
                          proposed_change=g['proposal'], live_change_url='https://onechange.me/c/' + public_id,
                          live_original_url=f'https://onechange.me/api/comparisons/{public_id}/image/original',
                          live_edit_url=f'https://onechange.me/api/comparisons/{public_id}/image/edited',
                          framing=framing, exact_prompt=g['prompt'], source=metadata['source'],
                          original_file=f'private/launch-photo-review-2026-11-27/{batch}/{g["original"]}',
                          edit_file=f'private/launch-photo-review-2026-11-27/{batch}/{g["edit"]}',
                          approved_sha256={side:a['approved_sha256'] for side,a in assets.items()},
                          delivery_sha256={side:a['sha256'] for side,a in assets.items()}))

for env in ['staging', 'production']:
    cfg = config['env'][env]
    out = folder / (env + '-import')
    out.mkdir(exist_ok=True)
    manifest = dict(version=1, scope='Twelve user-approved adventurous pairs; preserve existing data; zero baseline votes.',
                    seed_batch=batch, copy_source=str(approved_copy), copy_source_sha256=digest(approved_copy),
                    account_id=cfg['account_id'], database_id=cfg['d1_databases'][0]['database_id'],
                    database_name=cfg['d1_databases'][0]['database_name'], bucket=cfg['r2_buckets'][0]['bucket_name'],
                    origin=cfg['vars']['APP_ORIGIN'], migration='0023_seed_comparisons.sql', rows=rows,
                    counts=dict(pairs=12, backgrounds=8, delivery_bytes=sum(a['bytes'] for r in rows for a in r['assets'].values())), public_ids=ids)
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n')

handoff = root / 'docs' / 'marketing'
handoff.mkdir(parents=True, exist_ok=True)
(handoff / 'bold-changes-12.json').write_text(json.dumps(dict(status='prepared_not_yet_published', seed_batch=batch,
    marketing_collection=collection, marketing_candidate=True, copy_origin=copy['copy_origin'], rows=inventory), indent=2, ensure_ascii=False) + '\n')
print('Prepared 12 UUID pairs, 24 delivery files, 8 comments and matching environment manifests; no hosted changes.')
