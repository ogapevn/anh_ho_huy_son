"""Import only the video track of the requested reference's background MP4.

Read container metadata first, then request video chunk byte ranges only.
Audio sample bytes are never requested. Remux without re-encoding so video
samples, composition timestamps, duration and loop cadence remain unchanged.
"""
from pathlib import Path
from urllib.request import Request, urlopen
import hashlib
import json
import struct

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://kovapaint.com.vn/wp-content/themes/CanhCamTheme/img/video-bg.mp4'


def read_range(offset, length):
    request = Request(URL, headers={'User-Agent': 'Mozilla/5.0',
                                   'Range': 'bytes=%d-%d' % (offset, offset + length - 1)})
    with urlopen(request, timeout=45) as response:
        if response.status != 206 or not response.headers.get('Content-Range', '').startswith('bytes %d-' % offset):
            raise ValueError('Server must honor byte ranges; no response body read')
        result = response.read(length)
    if len(result) != length:
        raise ValueError('Truncated byte range')
    return result


def boxes(data, start=0, end=None):
    end = len(data) if end is None else end
    while start < end:
        if start + 8 > end:
            raise ValueError('Truncated MP4 box')
        size, kind = struct.unpack_from('>I4s', data, start)
        if size < 8 or start + size > end:
            raise ValueError('Unsupported MP4 box size')
        yield kind, start, start + 8, start + size
        start += size


def children(data, box):
    return list(boxes(data, box[2], box[3]))


def child(data, box, kind):
    return next(value for value in children(data, box) if value[0] == kind)


def track_info(data, track):
    media = child(data, track, b'mdia')
    handler = child(data, media, b'hdlr')
    kind = data[handler[2] + 8:handler[2] + 12]
    table = child(data, child(data, media, b'minf'), b'stbl')
    table_boxes = children(data, table)
    if any(value[0] == b'co64' for value in table_boxes):
        raise ValueError('This importer expects 32-bit chunk offsets')
    offsets_box = child(data, table, b'stco')
    count = struct.unpack_from('>I', data, offsets_box[2] + 4)[0]
    offsets = struct.unpack_from('>%dI' % count, data, offsets_box[2] + 8)
    sizes_box = child(data, table, b'stsz')
    fixed_size, sample_count = struct.unpack_from('>II', data, sizes_box[2] + 4)
    sizes = [fixed_size] * sample_count if fixed_size else struct.unpack_from('>%dI' % sample_count, data, sizes_box[2] + 12)
    mapping_box = child(data, table, b'stsc')
    entry_count = struct.unpack_from('>I', data, mapping_box[2] + 4)[0]
    mapping = [struct.unpack_from('>III', data, mapping_box[2] + 8 + index * 12) for index in range(entry_count)]
    chunks, sample, entry = [], 0, 0
    for index, offset in enumerate(offsets, 1):
        while entry + 1 < len(mapping) and mapping[entry + 1][0] <= index:
            entry += 1
        number = mapping[entry][1]
        size = sum(sizes[sample:sample + number])
        if size <= 0:
            raise ValueError('Invalid video chunk size')
        chunks.append((offset, size))
        sample += number
    if sample != sample_count:
        raise ValueError('Chunk/sample count mismatch')
    return {'kind': kind, 'chunks': chunks, 'offsets_box': offsets_box,
            'samples': sample_count, 'track': track}


def main():
    offset, ftyp, moov = 0, None, None
    for _ in range(16):
        header = read_range(offset, 8)
        size, kind = struct.unpack('>I4s', header)
        if size < 8:
            raise ValueError('Unsupported top-level MP4 box')
        if kind == b'ftyp':
            ftyp = read_range(offset, size)
        elif kind == b'moov':
            if size > 1000000:
                raise ValueError('Unexpected metadata size')
            moov = read_range(offset, size)
            break
        offset += size  # Skip the complete mdat payload without reading it.
    if ftyp is None or moov is None:
        raise ValueError('Missing MP4 metadata')
    root = list(boxes(moov))[0]
    tracks = [track_info(moov, box) for box in children(moov, root) if box[0] == b'trak']
    videos = [track for track in tracks if track['kind'] == b'vide']
    if len(videos) != 1:
        raise ValueError('Expected exactly one video track')
    video = videos[0]
    other_chunks = [chunk for track in tracks if track['kind'] != b'vide' for chunk in track['chunks']]
    for start, size in video['chunks']:
        if any(start < other + length and other < start + size for other, length in other_chunks):
            raise ValueError('Video byte range overlaps another track')
    patched = bytearray(moov)
    position = len(ftyp) + 8
    for index, (_, size) in enumerate(video['chunks']):
        struct.pack_into('>I', patched, video['offsets_box'][2] + 8 + index * 4, position)
        position += size
    kept = []
    for box in children(moov, root):
        if box[0] != b'trak' or box[1] == video['track'][1]:
            kept.append(bytes(patched[box[1]:box[3]]))
    movie_metadata = b''.join(kept)
    destination = ROOT / 'public/media/home-background.mp4'
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_suffix('.part')
    digest = hashlib.sha256()
    try:
        with temporary.open('wb') as output:
            output.write(ftyp)
            output.write(struct.pack('>I4s', position - len(ftyp), b'mdat'))
            for index, (start, size) in enumerate(video['chunks']):
                payload = read_range(start, size)
                output.write(payload)
                digest.update(payload)
                if index % 25 == 0:
                    print('Video chunks:', index + 1, '/', len(video['chunks']), flush=True)
            output.write(struct.pack('>I4s', len(movie_metadata) + 8, b'moov') + movie_metadata)
        temporary.replace(destination)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise
    manifest = {'source': URL, 'path': '/media/home-background.mp4',
                'method': 'MP4 metadata + video-only byte ranges; audio payload never requested',
                'videoSamples': video['samples'], 'videoChunks': len(video['chunks']),
                'videoPayloadSha256': digest.hexdigest(), 'audioTracks': 0,
                'reencoded': False, 'bytes': destination.stat().st_size}
    (ROOT / 'docs/home-motion/video-source.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
