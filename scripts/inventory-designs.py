"""Map every supplied HTML screen to an implemented route and UI state."""
from html.parser import HTMLParser
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'stitch_website_th_ng_hi_u_s_n 3'


class Outline(HTMLParser):
    def __init__(self):
        super().__init__()
        self.headings = []
        self.current = None
        self.images = 0

    def handle_starttag(self, tag, attrs):
        if tag in ['h1', 'h2']:
            self.current = []
        if tag == 'img':
            self.images += 1

    def handle_data(self, text):
        if self.current is not None:
            self.current.append(text)

    def handle_endtag(self, tag):
        if tag in ['h1', 'h2'] and self.current is not None:
            self.headings.append(' '.join(''.join(self.current).split()))
            self.current = None


def destination(name):
    if 'tra_c_u_b_o_h_nh_chi_ti_t' in name:
        return '/bao-hanh/phieu/DEMO-BH-001', 'authenticated detail and support'
    if 'tra_c_u_b_o_h_nh' in name:
        return '/bao-hanh', 'challenge, verified list, errors and session expiry'
    if 'h_th_ng_chi_nh_nh' in name:
        return '/chi-nhanh', 'branch search and warranty entry'
    if 'trang_chi_nh_nh' in name:
        return '/chi-nhanh/phuong-nam-sam-son', 'branch detail'
    if 't_nh_l_ng_s_n' in name:
        return '/tinh-luong-son', 'form and calculated result'
    if 'b_ng_m_u_so_s_nh' in name:
        return '/bang-mau/so-sanh', 'comparison; saved colors at /mau-da-luu'
    if 'b_ng_m_u_chi_ti_t' in name:
        return '/bang-mau/MLX-402', 'color detail'
    if 'b_ng_m_u_danh_s_ch' in name:
        return '/bang-mau', 'query-string filters, favorites and compare tray'
    if 'ph_i_m_u_b_c_2' in name:
        return '/phoi-mau/khong-gian/biet-thu-san-vuon?buoc=chon-mau', 'palette selection'
    if 'ph_i_m_u_b_c_3' in name:
        return '/phoi-mau/khong-gian/biet-thu-san-vuon', 'interactive masks, history and export'
    if 'ph_i_m_u_xem' in name:
        return '/phoi-mau/phuong-an/:id', 'saved local scheme, before/after and export'
    if 'ph_i_m_u' in name:
        return '/phoi-mau', 'space library and selection'
    if 'chi_ti_t_s_n_th_thao' in name:
        return '/san-pham/son-the-thao', 'sports material detail'
    if 'chi_ti_t_s_n_' in name:
        return '/san-pham/son-da', 'stone material detail'
    if 'v_ng_mi_n_v_ng_cao' in name:
        return '/vung-mien/vung-cao', 'highland story'
    if 'v_ng_mi_n_ven_bi_n' in name:
        return '/vung-mien/ven-bien', 'coastal region detail'
    if 'c_u_chuy_n_ven_bi_n' in name:
        return '/cau-chuyen/giu-sac-mau-truoc-gio-bien', 'coastal editorial'
    if 'v_ng_mi_n' in name:
        return '/cau-chuyen/ngoi-nha-qua-mua-nom-am', 'humid-weather editorial'
    if 'c_u_chuy_n' in name:
        return '/cau-chuyen/mot-khoang-xanh-de-tho', 'color inspiration editorial'
    if 'trang_ch' in name:
        return '/', 'responsive homepage; consolidated variants'
    raise ValueError('Unmapped design: ' + name)


items = []
for file in sorted(SOURCE.glob('*/code.html')):
    parser = Outline()
    parser.feed(file.read_text())
    route, state = destination(file.parent.name)
    items.append({'template': file.parent.name, 'route': route, 'state': state,
                  'device': 'mobile' if 'mobile' in file.parent.name else 'desktop',
                  'headings': parser.headings, 'imageCount': parser.images,
                  'html': str(file.relative_to(ROOT)),
                  'screenshot': str((file.parent / 'screen.png').relative_to(ROOT))})
(ROOT / 'docs/design-inventory.json').write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n')
print(f'Mapped {len(items)} design screens.')
