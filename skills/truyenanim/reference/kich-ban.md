# script.json

Mẫu đầy đủ: `<skill>/examples/hat-ngo/script.json`.

| Trường | Ý nghĩa |
|---|---|
| `id` | tên tệp phim: chữ thường không dấu, số, gạch nối |
| `ten` | tên truyện, hiện ở cảnh mở đầu |
| `giong` | vai → giọng VieNeu. Bắt buộc có vai `ke` (người dẫn chuyện) |
| `giong_edge` | tùy chọn, khi dùng edge-tts: vai → `nu` hoặc `nam` |
| `toc_do` | mặc định 0.85, vừa tai học sinh lớp 2; lớp 1 khoảng 0.8, lớp 4-5 khoảng 0.95 |
| `noi_bat` | cụm từ tô đỏ trong phụ đề |
| `doc_thay` | chữ → cách viết cho máy đọc đúng. Phụ đề giữ nguyên, ví dụ `{"Ò ó o…": "ò ó o"}` |
| `canh` | danh sách cảnh |

Mỗi cảnh:

| Trường | Ý nghĩa |
|---|---|
| `id` | trùng với khóa trong `canh.tsx` |
| `hinh` | mô tả hình |
| `loi` | `[["vai", "câu"], …]`, mỗi phần tử là một phụ đề |
| `tu_kho` | `["từ", "câu giải nghĩa"]`, đọc sau `loi` |
| `hoi` | `{"cau", "goi_y"?, "cho"?}`: hỏi, chờ `cho` giây (mặc định 5), rồi đọc gợi ý |
| `hoi_truoc` | `true`: hỏi trước `loi`, hợp với cảnh kết |

Số thứ tự câu dùng trong `canh.tsx` theo đúng thứ tự đọc: lời, từ khó, câu hỏi, gợi ý. Với `hoi_truoc`: câu hỏi, gợi ý, lời, từ khó.

## Viết lời

- **Giữ nguyên văn câu kể** của bài đọc, để con nhận ra bài khi quay lại làm câu hỏi. Phần thêm chỉ gồm lời chào, giải nghĩa, câu hỏi, lời kết.
- **Mỗi cảnh một ý**, khoảng 4 đến 6 cảnh cộng mở và kết, tổng 1 đến 2 phút.
- **Câu dài** thì tách ở dấu chấm hoặc dấu phẩy sẵn có.
- **Từ khó:** một hoặc hai từ, giải nghĩa bằng việc con từng gặp. Từ nào bài tập hỏi nghĩa thì để con tự nghĩ.
- **Câu hỏi:** một câu "vì sao" ở giữa truyện có gợi ý, một câu mở ở cuối cho con kể với bố mẹ. Tránh trùng câu trong bài tập.
- **Lời thoại nhân vật** dùng giọng riêng. Bỏ dấu ngoặc kép quanh lời thoại vì nhân vật tự nói.

## Giọng VieNeu

- Nữ, Bắc: Quỳnh Anh, Ngọc Linh (kể chuyện), Ngọc Huyền, Trúc Ly, Mai Anh, Đoan Trang. Nữ, Trung: Ngọc Trân. Nữ, Nam: Thùy Dung, Thục Đoan, Mỹ Duyên, Kim Thanh.
- Nam, Bắc: Quốc Tuấn, Thiện Minh (kể chuyện), Hải Đăng, Minh Đức, Phạm Tuyên, Xuân Vĩnh, Thanh Bình. Nam, Trung: Quang Sơn. Nam, Nam: Thái Sơn, Minh Triết, Đức Trí.
