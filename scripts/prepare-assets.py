"""Import the selected Stitch assets locally, keeping their source traceable."""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
import json
import shutil
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'stitch_website_th_ng_hi_u_s_n 3'


class Images(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []

    def handle_starttag(self, tag, attrs):
        if tag == 'img':
            self.images.append(dict(attrs))


SELECTION = {
    'minolux_giao_di_n_g_c_n_i_dung_c_p_nh_t_01._trang_ch_desktop': [
        'hero', 'lime-texture', 'courtyard', 'forest', 'green-room',
        'terracotta', 'corridor', 'living', 'bedroom', 'reading', 'facade',
        'humid-house', 'coast-wall', 'veranda', 'studio', 'pigment',
        'gallery', 'evening-house',
    ],
    '01._trang_ch_minolux_desktop': [
        'villa', 'wood-detail', 'coast', 'urban', 'highland', 'coast-terrace',
        'stone', 'sports', 'loft', 'brick-corridor', 'swatches', 'moodboard',
        'blueprint', 'surface', 'showroom',
    ],
    '10._ph_i_m_u_b_c_3_p_d_ng_m_u_theo_v_ng_desktop': ['visualizer-villa'],
    '07._m_u_nh_ph_i_m_u_th_vi_n_desktop': ['space-garden', 'space-living', 'space-coastal', 'space-townhouse', 'space-bedroom', 'space-dining'],
    '08._ph_i_m_u_b_c_1_ch_n_kh_ng_gian_desktop': [None, 'space-bedroom-clean', None, None, None, None, None],
}


def download(item):
    target = ROOT / 'public' / item['path'].lstrip('/')
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        if not item['source'].startswith('https://'):
            shutil.copy2(ROOT / item['source'], target)
            return item
        request = urllib.request.Request(item['source'], headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(request, timeout=45) as response:
            if not response.headers.get_content_type().startswith(('image/', 'font/', 'application/')):
                raise ValueError(f"Unexpected response for {item['path']}")
            with target.with_suffix(target.suffix + '.part').open('wb') as output:
                shutil.copyfileobj(response, output)
        target.with_suffix(target.suffix + '.part').replace(target)
    return item


def main():
    manifest = []
    for directory, names in SELECTION.items():
        parser = Images()
        parser.feed((SOURCE / directory / 'code.html').read_text())
        if len(names) != len(parser.images):
            raise ValueError(f'Asset count changed in {directory}')
        for name, image in zip(names, parser.images):
            if name is None:
                continue
            manifest.append({
                'path': f'/images/{name}.jpg', 'source': image['src'],
                'description': image.get('alt') or image.get('data-alt', ''),
                'template': directory,
            })
    font_base = 'https://kovapaint.com.vn/wp-content/themes/CanhCamTheme/fonts/'
    manifest.append({'path': '/images/footer-mask.png',
                     'source': 'https://kovapaint.com.vn/wp-content/themes/CanhCamTheme/img/footer-mask.png',
                     'description': 'Decorative red and gold footer background from the requested KOVA reference'})
    for name in ['Google_Sans_Flex-normal-400.woff', 'Google_Sans_Flex-normal-500.woff',
                 'Google_Sans_Flex-normal-700.woff', 'BeautiqueDisplay-Regular.woff2',
                 'BeautiqueDisplay-Medium.woff2', 'BeautiqueDisplay-Bold.woff2']:
        manifest.append({'path': '/fonts/' + name, 'source': font_base + name,
                         'description': 'Typography from the requested KOVA reference'})
    for directory, name in [
        ('architectural_exterior_facade_and_columns_of_a_contemporary_vietnamese_villa', 'stone-villa.png'),
        ('wide_architectural_photograph_of_a_clean_outdoor_pickleball_court_with_blue', 'sports-court.png'),
        ('close_up_architectural_sample_of_granite_textured_stone_paint_coating_s_n_gi', 'stone-texture.png'),
    ]:
        manifest.append({'path': '/images/' + name, 'source': str((SOURCE / directory / 'screen.png').relative_to(ROOT)),
                         'description': 'Original standalone architectural image supplied with the design'})
    with ThreadPoolExecutor(max_workers=4) as executor:
        list(executor.map(download, manifest))
    (ROOT / 'docs' / 'asset-manifest.json').write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'Prepared {len(manifest)} local assets.')


if __name__ == '__main__':
    main()
