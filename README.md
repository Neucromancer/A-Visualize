# A-Visualize — Trực quan hóa thuật toán tìm đường trên lưới 2D

Ứng dụng web tương tác minh họa từng bước hoạt động của các thuật toán tìm đường trên bản đồ lưới 2D (Frontend **React** + Backend **Spring Boot**).

---

## Các thuật toán được hỗ trợ

| Thuật toán | Công thức đánh giá | Mô tả ngắn gọn | Tối ưu đường đi |
| --- | --- | --- | --- |
| **Greedy Best-First** | `f(n) = h(n)` | Luôn chọn ô có ước lượng khoảng cách đến đích (`h`) nhỏ nhất. Chạy rất nhanh nhưng dễ đi vào ngõ cụt và **không** đảm bảo tìm ra đường ngắn nhất. | Không |
| **Dijkstra** | `f(n) = g(n)` | Chỉ xét chi phí thực tế từ điểm xuất phát (`h = 0`), mở rộng đều ra xung quanh. Luôn tìm được đường đi ngắn nhất nhưng duyệt nhiều ô. | Có |
| **A\*** | `f(n) = g(n) + h(n)` | Kết hợp chi phí đã đi (`g`) và ước lượng tới đích (`h`). Giữ được đường đi ngắn nhất (khi heuristic hợp lệ) và giảm đáng kể số ô phải duyệt so với Dijkstra. | Có (khi `h` admissible) |
| **Weighted A\*** | `f(n) = g(n) + w · h(n)` (`w ≥ 1`) | Nhân thêm trọng số `w` cho `h` để ưu tiên tiến thẳng về đích nhanh hơn; đổi lại có thể đánh đổi độ ngắn nhất của đường đi. | Không (khi `w > 1`) |
| **Bidirectional A\*** | A\* từ 2 đầu (`Start` & `Goal`) | Chạy song song hai mặt trận tìm kiếm từ điểm đầu (Forward) và điểm đích (Backward) cho tới khi gặp nhau, giúp thu hẹp không gian tìm kiếm trên bản đồ lớn. | Có (khi `h` admissible) |

### Tính năng chính
- **Heuristic:** `Manhattan`, `Euclidean`, `Octile`, `Chebyshev` (hỗ trợ di chuyển **4 hướng** và **8 hướng** có tùy chọn chặn cắt góc tường).
- **Tương tác bản đồ:** Vẽ/xóa tường trực tiếp bằng chuột, kéo thả `Start (S)` / `Goal (G)`, sinh mê cung, tạo vật cản ngẫu nhiên, đổi kích thước lưới, chọn bản đồ mẫu và Import/Export JSON.
- **Step-by-Step & Inspector:** Tua từng bước (`0.05x` – `4x`), xem giá trị `g`, `h`, `f`, trạng thái xét lân cận và bảng **Priority Queue** theo thời gian thực.
- **So sánh song song:** Chạy và đối chiếu trực diện 2 thuật toán trên cùng một bản đồ (`Nodes Expanded`, `Nodes Generated`, `Path Cost`, `Path Length`, `Execution Time`).

---

## Yêu cầu môi trường

- **Java 17+** (khuyến nghị Java 17 trở lên; Backend có sẵn Maven Wrapper `mvnw` / `mvnw.cmd`).
- **Node.js & npm** (khuyến nghị Node.js 18+).

---

## Cách chạy ứng dụng

### Cách 1: Click file chạy nhanh (Windows)
1. Nhấp đúp vào file **`start-app.bat`** ở thư mục gốc của dự án.
2. Script sẽ tự động:
   - Cài đặt `node_modules` ở lần chạy đầu (nếu chưa có).
   - Khởi động Backend Spring Boot tại `http://localhost:8080`.
   - Khởi động Frontend React và mở tại `http://localhost:3000`.

### Cách 2: Chạy bằng lệnh (Terminal)

**1. Khởi động Backend (cổng `8080`):**
```bash
cd backend/project1
# Windows:
mvnw.cmd spring-boot:run
# macOS / Linux (hoặc nếu máy đã cài sẵn Maven):
./mvnw spring-boot:run
# hoặc: mvn spring-boot:run
```

**2. Khởi động Frontend (cổng `3000`):**
Mở một terminal khác:
```bash
cd frontend/sum-two-number
npm install
npm start
```

Sau đó truy cập trình duyệt tại: **http://localhost:3000**
