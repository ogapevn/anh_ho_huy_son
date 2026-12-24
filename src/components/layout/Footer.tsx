import { Link } from 'react-router-dom'
import { navigation, site } from '../../content/site'
import { Logo } from './Header'
import { Icon } from '../ui/Icon'
import styles from './Layout.module.css'
import { Picture } from '../content/Shared'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Picture name="footer-mask.png" alt="" sizes="1920px" className={styles.footerBackground} />
      <div className="container">
        <div className={styles.footerCallout}>
          <div>
            <p className="eyebrow">Bắt đầu câu chuyện của bạn</p>
            <h2>
              Cùng bạn tìm sắc màu
              <br />
              cho một nơi thuộc về.
            </h2>
          </div>
          <Link to="/lien-he" className="button gold">
            KẾT NỐI CÙNG MINOLUX
            <Icon name="arrow" />
          </Link>
        </div>
        <div className={styles.footerGrid}>
          <div>
            <Logo />
            <p>
              Cảm hứng đến từ nơi chốn.
              <br />
              Chất liệu được phát triển để thích nghi.
            </p>
            <Link to="/ve-minolux" className={styles.footerTextLink}>
              Tìm hiểu về MINOLUX <Icon name="arrow" width={16} />
            </Link>
          </div>
          <div>
            <h3>Khám phá</h3>
            {navigation.slice(0, 4).map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          <div>
            <h3>Công cụ & hỗ trợ</h3>
            <Link to="/tinh-luong-son">Tính lượng sơn</Link>
            <Link to="/phoi-mau">Mẫu nhà phối màu</Link>
            <Link to="/chi-nhanh">Tìm chi nhánh</Link>
            <Link to="/bao-hanh">Tra cứu bảo hành</Link>
            <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
          </div>
          <div>
            <h3>Liên hệ</h3>
            {site.contactAddress && <p>{site.contactAddress}</p>}
            {site.contactPhone && (
              <a href={`tel:${site.contactPhone.replace(/[^+\d]/g, '')}`}>{site.contactPhone}</a>
            )}
            {site.contactEmail && <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}
            <p>Khám phá vật liệu và lựa chọn màu cho công trình của bạn.</p>
            <Link to="/lien-he">
              Gửi yêu cầu tư vấn <Icon name="arrow" width={16} />
            </Link>
          </div>
        </div>
        <div className={styles.copyright}>
          <span>© 2026 MINOLUX. Sắc màu từ nơi chốn.</span>
          <span>Kiến trúc · Chất liệu · Cuộc sống</span>
        </div>
      </div>
    </footer>
  )
}
