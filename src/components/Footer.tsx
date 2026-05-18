import Link from "next/link"

export default function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="text-2xl font-black tracking-tighter text-red-600 mb-4 block">
              VINA<span className="text-gray-900">NEWS</span>
            </Link>
            <p className="text-sm text-gray-600 max-w-sm mb-4">
              VinaNews - Kênh tin tức tổng hợp hàng đầu Việt Nam. Cập nhật tin tức nóng hổi, chính xác và khách quan nhất.
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>© 2026 VinaNews. Tất cả quyền được bảo lưu.</p>
              <p>Giấy phép số: 123/GP-BTTTT cấp ngày 21/04/2026.</p>
              <p>Chịu trách nhiệm nội dung: Nguyễn Văn A.</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold mb-4">Danh mục</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li><Link href="/" className="hover:text-red-600">Thời sự</Link></li>
              <li><Link href="/" className="hover:text-red-600">Thế giới</Link></li>
              <li><Link href="/" className="hover:text-red-600">Kinh doanh</Link></li>
              <li><Link href="/" className="hover:text-red-600">Thể thao</Link></li>
              <li><Link href="/" className="hover:text-red-600">Giải trí</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">Liên hệ</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>Email: contact@vinanews.vn</li>
              <li>Hotline: 1900 1234</li>
              <li>Địa chỉ: Tòa nhà VinaNews, Hà Nội</li>
            </ul>
            <div className="flex gap-4 mt-4">
              {/* Social Icons Placeholder */}
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-600 cursor-pointer transition-colors">f</div>
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-600 cursor-pointer transition-colors">t</div>
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-600 cursor-pointer transition-colors">y</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
