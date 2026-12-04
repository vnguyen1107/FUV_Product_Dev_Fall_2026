# Bản Phác Thảo Thiết Kế & Tính Năng (Draft v3)
## Quỹ MoMo — Chuỗi Kỳ Giữ Nhịp, Bối Cảnh Phong Cảnh Duolingo & Nhân Vật Toàn Thân

- **Nhánh làm việc độc lập:** `feat/momo-streak-widget` (giữ nguyên nhánh `main` và chưa sửa code trong `src/`).
- **Tổng hợp tinh hoa Draft v3:**
  1. **Khôi phục trọn vẹn dàn tư thế toàn thân sống động (rõ tay chân, giàu biểu cảm):** Dùng bộ minh họa hạt mịn `Trợ thủ MoMo 2.0` đa dạng dáng điệu (*vẫy tay chào, dang hai tay đón Tết, ôm đồng xu vàng tích lũy, chạy hối hả sát hạn, bay ăn mừng sau ô cửa kính phi thuyền mây, đứng bình thản bảo lưu*).
  2. **Hệ 7 Bối cảnh Background Minh họa kiểu Duolingo (`assets/scenes/*.svg`):** Thay cho nền màu trơn đơn điệu, mỗi Widget là một khung cảnh minh họa sống động (Bình minh Đồi thông Đà Lạt, Thảo nguyên Nắng sớm, Hoa Mai Tết Vàng, Hoàng hôn Sát hạn rực lửa, Vũ trụ Sao Ăn mừng, Núi Băng Cực quang Freeze, Kho Quỹ Lavender) có lớp chuyển sáng bảo vệ độ đọc của chữ bên trái.
  3. **Huy hiệu Vector Hình học thiết kế bằng `logo-design-skill` (`assets/marks/*.svg`):** Tự thiết kế biểu tượng *Ngọn lửa Chuỗi MoMo* (`91/100` SVG audit) và *Khiên tinh thể Băng 30°* (`92/100` SVG audit).
  4. **Giữ vững toàn bộ chuẩn UI đã chốt:** Logo App MoMo chính thức `#A50064`, lưới chữ phẳng `tabular-nums` không rớt dòng lộn xộn, tỷ lệ khung iOS chuẩn (`4×2` và `2×2` vuông), cùng kịch bản **Kỳ góp thứ 5** xuyên suốt hợp lý 100%.

---

## 1. Hệ Bối Cảnh Background Đa Dạng (Theo Chủ Đề Quỹ & Thời Điểm Kỳ Góp)

| Mã Scene | Tên bối cảnh | Khi nào xuất hiện | Bảng màu chủ đạo & Điểm nhấn minh họa |
|---|---|---|---|
| `scene-01-sunrise.svg` | **Bình minh Đồi thông** | Đầu kỳ / Quỹ Du lịch | Hồng sớm mai, mặt trời mọc sau đồi thông tím hồng Đà Lạt |
| `scene-02-meadow.svg` | **Thảo nguyên Nắng sớm** | Giữa kỳ / Quỹ Học tập & Mục tiêu | Xanh mint ngọc lục bảo, tia nắng xiên và đồng xu vàng lơ lửng |
| `scene-06-tet-gold.svg` | **Nắng Xuân Mai Vàng** | Quỹ Tết / Sự kiện gia đình (`2×2` & `4×2`) | Vàng nắng ấm, đồi cam dịu và cánh hoa mai/đào nở |
| `scene-03-sunset-fire.svg` | **Hoàng hôn Sát hạn** | Còn ≤ 24h cuối kỳ chưa đủ định mức | Bầu trời chiều đỏ cam rực rỡ kiểu Duolingo nhắc khẩn khoản |
| `scene-04-galaxy-win.svg` | **Vũ trụ Sao Ăn mừng** | Vừa hoàn thành kỳ / Chạm mốc 50%–100% | Dải ngân hà Hồng MoMo `#A50064 → #F23892`, tia sáng hào quang & pháo giấy |
| `scene-05-arctic-freeze.svg` | **Núi Băng Cực quang** | Đang bật chế độ **Đóng băng nhịp (Freeze)** | Xanh băng Bắc Cực, đỉnh núi tuyết đa diện và bông tuyết lục giác |
| `scene-07-inapp-vault.svg` | **Kho Quỹ Lavender** | Thẻ theo dõi bên trong `QuyDetail` | Tím lavender pha hồng phấn dịu mắt, hòa quyện giao diện trong app MoMo |

---

## 2. Kịch bản Xuyên Suốt Kỳ Thứ 5 — Quỹ “Đi chơi Đà Lạt” (Mục tiêu 5.000.000đ)

Định mức kế hoạch: **500.000đ / kỳ**. Xuất phát đầu Kỳ 5 với **Chuỗi 4 kỳ liên tiếp (`2.000.000đ = 40%`)**:

1. **Bước 1 — Sáng đầu Kỳ 5 (Lương về):** Nền *Bình minh Đồi thông*, MoMo **vẫy tay chào**, số dư `2.000.000đ (40%)`, nút `+ Góp 500k`.
2. **Bước 2 — Giữa Kỳ 5 (Góp lẻ trước 250k):** Nền *Thảo nguyên Nắng sớm*, MoMo **hai tay ôm chặt đồng xu vàng**, số dư nhích lên `2.250.000đ (45%)`, nút cập nhật `+ Góp nốt 250k`.
3. **Bước 3 — Chiều muộn Sát hạn (Còn 6 giờ):** Nền *Hoàng hôn Sát hạn rực lửa*, MoMo **chạy vội nhắc giờ**, hiện song song 2 lựa chọn `Góp 250k` hoặc `Freeze`.
4. **Kết quả 4A — Góp đủ 500k:** Nền bừng sáng *Vũ trụ Sao Ăn mừng* kèm **lớp tiền cảnh ô cửa kính phi thuyền, vệt phản quang kính & bệ mây mờ** (`fg-window-4a.svg`) che khéo phần thân dưới giúp bố cục có chiều sâu không gian, chuỗi tăng **`4 → 5 kỳ liên tiếp!`** (`2.500.000đ = 50%`).
5. **Kết quả 4B — Bấm Freeze (nếu kẹt ví):** Nền chuyển sang *Núi Băng Cực quang*, MoMo **chống cằm an tâm giữ nhịp** (`momo-pose-curious.png`), giữ nguyên **`Đã bảo lưu 4 kỳ`**, phần thiếu `250k` tự động rải sang các kỳ kế tiếp.
