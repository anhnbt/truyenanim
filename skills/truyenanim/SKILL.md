---
name: truyenanim
description: Dựng video hoạt hình kể chuyện từ một bài đọc Tiếng Việt tiểu học (truyện, đoạn văn, bài tập đọc), nét màu nước và bút chì màu, có giọng đọc và phụ đề. Use when the user wants a story or reading passage turned into a narrated children's video (video bài đọc, phim từ truyện), or wants to change a video made this way.
---

# truyenanim: phim kể chuyện từ bài đọc

Bạn viết lời, vẽ hình bằng code và dàn cảnh. `run.mjs` lo giọng đọc, thời gian, phụ đề và xuất phim. Mọi hình đều vẽ bằng code, không dùng ảnh AI.

`<skill>` là thư mục chứa tệp này. Chạy `node "<skill>/run.mjs" <lệnh> [thư mục truyện] --json`. Stdout là một đối tượng JSON: `state`, `next` (việc kế tiếp), và `loi` khi hỏng. Cho `voice`, `draw`, `render` thời hạn 10 phút hoặc chạy nền.

Phim phục vụ việc **đọc hiểu**: con tự đọc bài trước, xem phim để hình dung lại, rồi quay về làm câu hỏi. Mọi quyết định về lời và hình đều theo mục đích đó.

## Các bước

1. **`doctor`.** Đi tiếp khi `state: ready`. Mọi lệnh `setup` đều tải về máy, nên nói dung lượng và chờ người dùng đồng ý. `giong: null` thì hỏi họ chọn: VieNeu (chạy trên máy, khoảng 1 GB) hay edge-tts (nhẹ, gửi lời thoại lên Microsoft).

2. **`new <thư mục>`**, rồi viết `script.json` theo `<skill>/reference/kich-ban.md`. Nếu người dùng có sẵn bài tập của bài đọc, đọc các câu hỏi trước khi viết để phim không nói hộ đáp án. Xong khi `validate --kich-ban` không còn lỗi và mỗi `nhac` đã được sửa hoặc có lý do giữ.

3. **Xin duyệt lời.** Gửi người dùng bảng cảnh, hình, lời, phân biệt câu nguyên văn với câu bạn thêm. Chỉ đi tiếp khi họ đồng ý, vì mọi bước sau đều tốn công làm lại nếu lời đổi.

4. **Viết `manh.ts` và `canh.tsx`** theo `<skill>/reference/ve-hinh.md`. Dùng nhân vật có sẵn khi truyện cho phép; nhân vật mới thì vẽ thành mảnh rời để cử động được. Xong khi `validate` sạch.

5. **`voice`, `draw`.** Mở xem từng ảnh trong `rieng`; sửa `manh.ts` và `draw` lại đến khi người chưa đọc truyện cũng nhận ra đó là gì.

6. **`preview`.** Mở mọi bảng khung hình, soát từng khung theo mục "Soát hình" trong `ve-hinh.md`. Lần dựng đầu tiên của một truyện, gửi một khung cho người dùng xem kiểu hình trước khi làm tiếp. Xong khi không khung nào còn lỗi trong bản xem thử mới nhất.

7. **`render`.** Báo đường dẫn, thời lượng, và các mốc giây có tên riêng, tiếng kêu hay từ lạ để người dùng nghe thử: bạn không nghe được. Câu đọc sai thì thêm vào `doc_thay`, chạy lại `voice` rồi `render`.

## Bản quyền và riêng tư

Bài trong sách giáo khoa hay đề thi thường có tác giả. Phim giữ nguyên văn thì để xem ở nhà. Khi người dùng muốn đăng công khai, nói rõ điều này và đề nghị viết truyện mới cùng chủ đề. Tên, trường, giọng nói của trẻ chỉ nên có trong phim xem riêng.
