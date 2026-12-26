# Vẽ mảnh và dàn cảnh

Khung hình 1920×1080, phụ đề chiếm từ y ≈ 895 trở xuống. Mặt đất nhân vật đứng: y ≈ 868-875. Nhập mọi thứ từ `'truyenanim'`. Kiểu và chú thích của từng hàm nằm trong `<skill>/studio/src/` (`co-ve.ts`, `hinh.tsx`, `thoi-gian.ts`).

## Có sẵn

| Thành phần | Ghi chú |
|---|---|
| `<GaTrong x y s lat bac mat mieng nga canh do t>` | (x, y) là bàn chân; mặc định quay phải, `lat` quay trái; `bac` là gà lớn màu nâu; `mat`: `cuoi`, `mo`, `buon`; `do`: đỏ mặt 0-1 |
| `<Vit x y s lat cuoi t>` | vịt con, `cuoi` 0-1 |
| `<Nen t matTroi toi nha>` | trời, đồi, nhà, cỏ; `matTroi` là độ cao mặt trời (380 ban ngày, 520 mới mọc); `toi` 0-1 cho buổi tối |
| `<Chuoi>`, `<Rom>` | cây chuối, đống rơm |
| `<LoiNoi x y w chu hien duoi>`, `<TenTruyen chu hien>` | bong bóng lời, biển tên |
| `<Anh n="tên mảnh">` | đặt một mảnh bất kỳ; mảnh chung khác: `lich`, `giay`, `giay_vang` |

## Cảnh: canh.tsx

Xuất `canh: BoCanh`, mỗi khóa là một `id` cảnh, nhận `{ t, dai, ten, m, het, noi }`: `t` giây từ đầu cảnh, `m(i)`/`het(i)` lúc câu thứ i bắt đầu và kết thúc, `noi(i)` câu i đang được đọc.

- **Bám theo lời:** tính mốc từ `m(i)`, `het(i)` thay vì số giây cố định, để đổi giọng hay tốc độ thì hình vẫn khớp.
- `em(t, a, b, từ, đến)` chuyển mềm trong khoảng giây a..b. `nhip(t, noi(i))` cho miệng đang nói.
- Mỗi khung hình được vẽ độc lập, nên chuyển động chỉ phụ thuộc `t`: dùng `Math.sin(t * …)`, không dùng `Math.random`, `useState` hay CSS animation.

## Mảnh: manh.ts

Mẫu: `<skill>/examples/hat-ngo/manh.ts`. Nhân vật nhiều khớp: xem gà trong `<skill>/studio/src/manh-chung.ts` (mảnh) và `hinh.tsx` (cách ghép).

- **Tách theo khớp:** thân, đầu, cánh hoặc tay, miệng trên, miệng dưới, trong miệng. Đặt gốc tọa độ ở khớp hoặc tâm mảnh, để xoay quanh đó. Mắt vẽ bằng SVG lúc ghép vì cần chớp và đổi nét mặt.
- **Che mối nối:** phần nối thò sâu vào mảnh bên cạnh, rồi phủ một mảnh lông hoặc cổ áo lên trên.
- `paint` tô hình khép kín. `dir` theo chiều lông mọc; dùng hàm khi thân cong. `den` nhỏ thì nét dày. Hình to cần `amp` lớn hơn (2.5-3), hình nhỏ dưới 1.
- Ba sắc `c`, `dk`, `lt` cùng họ màu, cách nhau rõ. Hình tách khỏi nền nhờ khác màu và mép đậm, không viền đen.
- `khung` chừa thêm khoảng 10 đơn vị quanh hình. `k` 1.3-1.6; lớn hơn khi mảnh được phóng to trong cảnh.

## Soát hình

Với từng khung của `preview`:

- hình đúng với câu đang đọc, và không cho thấy đáp án trước khi gợi ý được đọc;
- nhân vật quay mặt về phía người mình đang nói chuyện, chân chạm đất hoặc chạm vật đang đứng;
- đầu, mỏ, bong bóng nằm trọn trong khung và không đè lên nhau hay lên mặt nhân vật khác;
- không hở khớp, không mảnh nào cụt cạnh vì `khung` quá hẹp;
- phụ đề tối đa hai dòng, chữ tiếng Việt đủ dấu.

Xem thêm thời điểm bất kỳ, như giữa lúc di chuyển: `preview <thư mục> --giay 12.5,14,31`.
