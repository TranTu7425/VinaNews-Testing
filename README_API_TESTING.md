# Báo Cáo Kiểm Thử API - VinaNews

Tài liệu này ghi lại kết quả kiểm thử thủ công các API của dự án VinaNews bằng công cụ **Postman** ở môi trường local (`http://localhost:3000`).

---

## I. Môi Trường Kiểm Thử
* **Địa chỉ server:** `http://localhost:3000`
* **Công cụ sử dụng:** Postman Desktop Agent
* **Phương pháp xác thực:** Với các API yêu cầu đăng nhập, sử dụng Cookie `next-auth.session-token` lấy từ phiên đăng nhập thực tế của người dùng `Trần Anh Tú` (ID: `cmpb346ph011cnbcu7oe4awus`) trên trình duyệt để đính kèm vào header của Postman.

---

## II. Hướng Dẫn Các Bước Thao Tác Trên Postman

### 1. Đối với các API Công Khai (Public)
1. **Khởi chạy ứng dụng:** Mở terminal tại thư mục gốc dự án và chạy lệnh:
   ```bash
   npm run dev
   ```
2. **Cấu hình Request trong Postman:**
   * Tạo một Request mới.
   * Thiết lập **Phương thức** (GET/POST) và **Đường dẫn (URL)** tương ứng của API.
3. **Cấu hình Request Body (nếu API yêu cầu, ví dụ: `/api/register`):**
   * Chuyển sang tab **Body** nằm ngay dưới thanh địa chỉ URL.
   * Chọn tùy chọn **raw**.
   * Ở menu định dạng ngoài cùng bên phải, chọn **JSON**.
   * Điền nội dung JSON mẫu cần truyền vào khung soạn thảo.
4. **Gửi Request:** Nhấn nút **Send** để thực thi và xem kết quả trả về ở khung Response bên dưới.

### 2. Đối với các API Yêu Cầu Đăng Nhập (Authenticated)
Để vượt qua kiểm tra Session và tránh lỗi `401 Unauthorized`, thực hiện theo các bước sau:
1. **Đăng nhập trên trình duyệt:** 
   * Truy cập `http://localhost:3000` bằng trình duyệt web.
   * Đăng nhập tài khoản của bạn (ví dụ tài khoản: `Trần Anh Tú`).
2. **Lấy Token phiên đăng nhập:**
   * Nhấn phím **F12** (hoặc chuột phải chọn *Kiểm tra/Inspect*) để mở Công cụ nhà phát triển.
   * Chọn tab **Application** (trên Chrome/Edge) hoặc **Storage** (trên Firefox).
   * Tại thanh menu bên trái, tìm mục **Cookies** và chọn `http://localhost:3000`.
   * Tìm cookie có tên **`next-auth.session-token`** và sao chép (copy) toàn bộ giá trị (Value) của nó.
3. **Cấu hình Header trong Postman:**
   * Tại Request đang thiết lập trong Postman, chọn tab **Headers**.
   * Thêm một cặp Key-Value mới:
     * **Key:** `Cookie`
     * **Value:** `next-auth.session-token=<Giá_trị_cookie_đã_copy_ở_bước_trên>`
4. **Gửi Request:** Đảm bảo phương thức là `POST`, điền URL và Request Body (nếu có), sau đó nhấn **Send**.

---

## III. Kết Quả Kiểm Thử API Công Khai (Public APIs)

### 1. Đăng Ký Tài Khoản Mới
* **Phương thức:** `POST`
* **Đường dẫn:** `http://localhost:3000/api/register`
* **Body gửi lên (JSON):**
  ```json
  {
    "name": "Nguyen Van A",
    "email": "testuser@example.com",
    "password": "yourpassword123"
  }
  ```
* **Kết quả trả về (Response - 201 Created):**
  ```json
  {
      "message": "Đăng ký thành công",
      "user": {
          "id": "cmqhc0nhq0000z4vocvtd4vrh",
          "email": "testuser@example.com"
      }
  }
  ```
* **Trạng thái:** Hoạt động tốt.

### 2. Lấy Danh Sách Bình Luận Của Bài Viết
* **Phương thức:** `GET`
* **Đường dẫn:** `http://localhost:3000/api/articles/cmq7giaqy007mc1nbmoq8fgel/comments`
* **Kết quả trả về (Response - 200 OK):**
  ```json
  [
      {
          "id": "cmqhc55it0004z4vokg2l0y79",
          "content": "chúc mừng bạn nữ quá giỏi",
          "createdAt": "2026-06-17T00:31:11.670Z",
          "updatedAt": "2026-06-17T00:31:11.670Z",
          "articleId": "cmq7giaqy007mc1nbmoq8fgel",
          "userId": "cmpb346ph011cnbcu7oe4awus",
          "parentId": null,
          "reports": null,
          "user": {
              "id": "cmpb346ph011cnbcu7oe4awus",
              "name": "Trần Anh Tú",
              "image": ""
          },
          "replies": [
              {
                  "id": "cmqhc5gat0006z4vo6xds4kei",
                  "content": "mình cũng thấy vậy",
                  "createdAt": "2026-06-17T00:31:25.637Z",
                  "updatedAt": "2026-06-17T00:31:25.637Z",
                  "articleId": "cmq7giaqy007mc1nbmoq8fgel",
                  "userId": "cmpb346ph011cnbcu7oe4awus",
                  "parentId": "cmqhc55it0004z4vokg2l0y79",
                  "reports": null,
                  "user": {
                      "id": "cmpb346ph011cnbcu7oe4awus",
                      "name": "Trần Anh Tú",
                      "image": ""
                  },
                  "replies": []
              }
          ]
      }
  ]
  ```
* **Trạng thái:** Hoạt động tốt. API trả về cấu trúc phân cấp cây bình luận (bình luận con lồng trong mảng `replies` của bình luận cha) chính xác.

---

## IV. Kết Quả Kiểm Thử API Yêu Cầu Đăng Nhập (Authenticated APIs)

### 1. Thích Bài Viết (Like Article)
* **Phương thức:** `POST`
* **Đường dẫn:** `http://localhost:3000/api/articles/cmq7giaqy007mc1nbmoq8fgel/like`
* **Header:** Đã đính kèm Cookie đăng nhập hợp lệ.
* **Kết quả trả về (Response - 200 OK):**
  ```json
  {
      "liked": true
  }
  ```
* **Trạng thái:** Hoạt động tốt. Lượt thích bài viết đã được ghi nhận vào database cho tài khoản người dùng tương ứng.

### 2. Lưu Bài Viết (Save/Bookmark Article)
* **Phương thức:** `POST`
* **Đường dẫn:** `http://localhost:3000/api/articles/cmq7giaqy007mc1nbmoq8fgel/save`
* **Header:** Đã đính kèm Cookie đăng nhập hợp lệ.
* **Kết quả trả về (Response - 200 OK):**
  ```json
  {
      "saved": true
  }
  ```
* **Trạng thái:** Hoạt động tốt. Trạng thái lưu bài viết được lưu trữ và cập nhật chính xác.

### 3. Đăng Bình Luận Mới (Create Comment)
* **Phương thức:** `POST`
* **Đường dẫn:** `http://localhost:3000/api/articles/cmq7giaqy007mc1nbmoq8fgel/comments`
* **Header:** Đã đính kèm Cookie đăng nhập hợp lệ.
* **Body gửi lên (JSON):**
  ```json
  {
    "content": "Xin chào thế giới"
  }
  ```
* **Kết quả trả về (Response - 200 OK):**
  ```json
  {
      "id": "cmqhcsjlk000gz4vozd44dvef",
      "content": "Xin chào thế giới",
      "createdAt": "2026-06-17T00:49:23.000Z",
      "updatedAt": "2026-06-17T00:49:23.000Z",
      "articleId": "cmq7giaqy007mc1nbmoq8fgel",
      "userId": "cmpb346ph011cnbcu7oe4awus",
      "parentId": null,
      "reactions": null,
      "reports": null,
      "user": {
          "id": "cmpb346ph011cnbcu7oe4awus",
          "name": "Trần Anh Tú",
          "image": ""
      },
      "article": {
          "title": " Nữ sinh giành huy chương quốc gia đấu kiếm muốn trở thành nhà ngoại giao ",
          "slug": "nu-sinh-gianh-huy-chuong-quoc-gia-dau-kiem-muon-tro-thanh-nha-ngoai-giao-1781058941672-197"
      }
  }
  ```
* **Trạng thái:** Hoạt động tốt. Bình luận mới được tạo lập tức liên kết với tài khoản người dùng đăng nhập và bài viết tương ứng.

---

## V. Kiểm Thử Hiệu Năng Với JMeter (Performance Testing)

Để kiểm thử hiệu năng và khả năng chịu tải của các API dưới tác động của nhiều người dùng đồng thời, một kịch bản kiểm thử JMeter đã được thiết lập sẵn tại:
👉 **File kịch bản:** [jmeter/VinaNews_Test_Plan.jmx](file:///c:/projects/VinaNews/jmeter/VinaNews_Test_Plan.jmx)

### 1. Cấu Trúc Kịch Bản JMeter (`VinaNews_Test_Plan.jmx`)

Kịch bản được cấu hình với 2 nhóm người dùng (Thread Groups) chạy độc lập để giả lập các hành vi thực tế của hệ thống:

#### A. Nhóm 1: Public Readers Scenario (Guest Users)
* **Mục tiêu:** Giả lập lượng lớn người đọc vãng lai truy cập bài viết để đọc tin tức và bình luận.
* **Số lượng luồng (Threads):** 20 người dùng đồng thời (mặc định).
* **Số vòng lặp (Loops):** 5 vòng lặp.
* **Các Request:**
  * `GET /api/articles/${ARTICLE_ID}/comments`: Tải danh sách bình luận của bài viết.
* **Độ trễ giả lập (Think Time):** 1 giây (`Constant Timer` 1000ms) để mô phỏng hành vi đọc của người dùng trước khi gửi yêu cầu tiếp theo.

#### B. Nhóm 2: Interactive Users Scenario (Authenticated Users)
* **Mục tiêu:** Giả lập hành vi tương tác chuyên sâu của người dùng đã đăng nhập (thích, lưu bài viết, viết bình luận).
* **Số lượng luồng (Threads):** 5 người dùng đồng thời (mặc định).
* **Số vòng lặp (Loops):** 2 vòng lặp.
* **Cơ chế xác thực NextAuth tự động trong JMeter:**
  1. **Lấy CSRF Token:** Gửi yêu cầu `GET /api/auth/csrf` để nhận chuỗi CSRF token từ hệ thống.
  2. **Trích xuất Token:** Sử dụng `JSON Post Processor` với biểu thức JSONPath `$.csrfToken` lưu vào biến `${csrf_token}`.
  3. **Đăng nhập:** Gửi yêu cầu `POST /api/auth/callback/credentials` (Content-Type: `application/x-www-form-urlencoded`) đính kèm `csrfToken`, `email`, `password` và `json=true`.
  4. **Quản lý Cookie:** `HTTP Cookie Manager` sẽ tự động nhận diện và duy trì cookie phiên đăng nhập `next-auth.session-token` cho các requests tiếp theo.
* **Các Request tương tác:**
  * `POST /api/articles/${ARTICLE_ID}/like`: Thích/bỏ thích bài viết.
  * `POST /api/articles/${ARTICLE_ID}/save`: Lưu/bỏ lưu bài viết.
  * `POST /api/articles/${ARTICLE_ID}/comments`: Đăng bình luận mới với nội dung ngẫu nhiên theo số luồng `${__threadNum}`.

---

### 2. Hướng Dẫn Sử Dụng Kịch Bản JMeter

#### Bước 1: Chuẩn Bị & Khởi Động Dự Án
1. Đảm bảo ứng dụng VinaNews đang được chạy ở môi trường local:
   ```bash
   npm run dev
   ```
2. Đảm bảo tài khoản test đã được đăng ký và tồn tại trong cơ sở dữ liệu (ví dụ: `testuser@example.com` mật khẩu `yourpassword123`). Nếu chưa, bạn có thể thực hiện đăng ký qua giao diện hoặc qua Postman/JMeter (`/api/register`).

#### Bước 2: Nhập Kịch Bản Vào Apache JMeter
1. Tải và mở công cụ **Apache JMeter** (khuyến nghị phiên bản 5.5 trở lên).
2. Chọn **File** -> **Open** (hoặc tổ hợp phím `Ctrl + O`).
3. Tìm đến thư mục dự án và chọn file `jmeter/VinaNews_Test_Plan.jmx`.

#### Bước 3: Cấu Hình Biến Số (Nếu Cần)
Tại màn hình giao diện JMeter, chọn root node **VinaNews Performance Test Plan** ở mục **User Defined Variables**:
* `SCHEME`: Giao thức kết nối (`http` hoặc `https`).
* `HOST`: Địa chỉ server (`localhost` hoặc IP server staging/production).
* `PORT`: Cổng chạy ứng dụng (`3000`).
* `ARTICLE_ID`: Mã ID của bài viết thực tế có sẵn trong DB của bạn để test bình luận (mặc định đang đặt mẫu là `cmq7giaqy007mc1nbmoq8fgel`).
* `TEST_EMAIL`: Email của tài khoản dùng để đăng nhập test tương tác (`testuser@example.com`).
* `TEST_PASSWORD`: Mật khẩu của tài khoản test (`yourpassword123`).

#### Bước 4: Khởi Chạy Và Xem Kết Quả
1. Bấm nút **Start** (biểu tượng Play màu xanh lục trên thanh công cụ) để chạy test.
2. Chọn **View Results Tree** dưới các Thread Groups để xem chi tiết danh sách requests được gửi đi, mã phản hồi (HTTP status) và dữ liệu trả về thực tế.
3. Chọn **Summary Report** để xem các chỉ số đo lường hiệu năng tổng thể như:
   * **Samples:** Tổng số request đã gửi.
   * **Average / Min / Max:** Thời gian phản hồi trung bình, tối thiểu, tối đa (ms).
   * **Error %:** Tỷ lệ lỗi (lý tưởng là 0%).
   * **Throughput:** Số lượng yêu cầu được xử lý trên mỗi giây (TPS).

#### Bước 5: Chạy Chế Độ Không Giao Diện (Non-GUI Mode - Khuyến nghị cho tải lớn)
Khi cần test tải lớn (ví dụ: tăng lên 500-1000 users), hãy chạy JMeter bằng dòng lệnh để tối ưu tài nguyên máy:
```bash
jmeter -n -t jmeter/VinaNews_Test_Plan.jmx -l jmeter/results.jtl -e -o jmeter/dashboard
```
* Sau khi chạy xong, kết quả thống kê chi tiết dưới dạng trang HTML dashboard trực quan sẽ được tạo ra tại thư mục `jmeter/dashboard`.

