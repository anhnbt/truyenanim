# truyenanim

Skill cho Claude Code: đưa một **bài đọc Tiếng Việt** của con, nhận về **phim hoạt hình ngắn** kể lại câu chuyện, nét màu nước và bút chì màu, có giọng đọc tiếng Việt, phụ đề, giải nghĩa từ khó và câu hỏi cho con suy nghĩ.

```
/truyenanim Dựng phim từ bài đọc này cho con lớp 2: "Sáng sớm, Gà Tơ nhặt được một hạt ngô thật to…"
```

![Bốn khung hình của truyện mẫu Hạt ngô của Gà Tơ](docs/truyen-mau.jpg)

## Cài đặt

Cần [Claude Code](https://claude.com/claude-code), Node.js 20 trở lên và FFmpeg (Windows: `winget install Gyan.FFmpeg`). Giọng đọc cần thêm Python 3.11 trở lên.

Trong Claude Code:

```
/plugin marketplace add anhnbt/truyenanim
/plugin install truyenanim@truyenanim
```

Lần đầu dùng, Claude kiểm tra máy và **hỏi trước khi tải** từng phần:

| Phần | Dung lượng tải | Ghi chú |
|---|---|---|
| Remotion và trình duyệt dựng hình | khoảng 300 MB | bắt buộc, cài vào `~/.truyenanim` |
| Giọng VieNeu-TTS | khoảng 1 GB | đọc ngay trên máy, lời thoại không gửi đi đâu. Đã có sẵn thì dùng lại được |
| Giọng edge-tts | vài MB | gửi lời thoại lên dịch vụ của Microsoft |

## Cách dùng

1. **Dán bài đọc** hoặc đưa ảnh, PDF. Nói thêm con học lớp mấy, và gửi kèm câu hỏi của bài nếu có để phim không nói hộ đáp án.
2. **Duyệt lời thoại.** Claude gửi bảng cảnh, hình, lời. Bạn sửa ở bước này là nhanh nhất.
3. **Xem thử một khung hình**, ưng kiểu vẽ thì Claude làm tiếp.
4. **Nhận phim** `out/<tên>.mp4`, 1920×1080. Nhớ nghe thử trước khi cho con xem: máy có thể đọc sai tên riêng hoặc tiếng kêu. Chỉ cần nhắn "giây 35 đọc sai", Claude sửa đúng câu đó.

Muốn đổi gì cứ nói: *"đọc chậm lại"*, *"cho bác gà giọng nam miền Nam"*, *"thêm câu hỏi ở cảnh 2"*, *"vẽ con thỏ thay con vịt"*.

**Cho con xem thế nào:** con tự đọc bài trước, xem phim để hình dung lại, rồi quay về làm câu hỏi. Phim giúp hiểu bài, không thay việc đọc.

## Nhân vật và cảnh có sẵn

Gà con, gà lớn, vịt con, đống rơm, cây chuối, ngôi nhà, mặt trời, mây, đồi cỏ, bong bóng lời nói, tờ lịch. Truyện có nhân vật khác thì Claude vẽ thêm bằng code, nên lâu hơn và nên xem kỹ hình.

## Tự chạy không cần Claude

```bash
node skills/truyenanim/run.mjs doctor                 # máy còn thiếu gì
node skills/truyenanim/run.mjs setup                  # tải Remotion và trình duyệt
node skills/truyenanim/run.mjs setup --giong vieneu   # hoặc: edge
node skills/truyenanim/run.mjs new truyen/hat-ngo     # chép truyện mẫu
node skills/truyenanim/run.mjs validate truyen/hat-ngo
node skills/truyenanim/run.mjs voice truyen/hat-ngo   # --giong none: phim không tiếng
node skills/truyenanim/run.mjs draw truyen/hat-ngo
node skills/truyenanim/run.mjs preview truyen/hat-ngo # khung xem thử ở out/xem
node skills/truyenanim/run.mjs render truyen/hat-ngo
```

Một truyện gồm ba tệp: `script.json` (lời, [cách viết](skills/truyenanim/reference/kich-ban.md)), `manh.ts` (mảnh vẽ riêng) và `canh.tsx` (dàn cảnh, [cách vẽ](skills/truyenanim/reference/ve-hinh.md)).

Đã có sẵn dự án Remotion 4 thì dùng lại: `setup --node-modules <đường dẫn node_modules>`. Đã có sẵn VieNeu hoặc edge-tts trong một venv thì: `setup --python <đường dẫn python của venv>`.

## Trước khi đăng phim lên mạng

- **Bài đọc** trong sách giáo khoa, đề thi thường có tác giả. Phim giữ nguyên văn chỉ nên xem ở nhà. Muốn đăng công khai, hãy nhờ Claude viết truyện mới cùng chủ đề.
- **Thông tin của con:** đừng để tên, trường, giọng nói của con trong phim công khai.

## Giấy phép

Mã nguồn và truyện mẫu: [MIT](LICENSE). Thành phần khác giữ giấy phép riêng:

- [Remotion](https://www.remotion.dev/docs/license): miễn phí cho cá nhân và nhóm nhỏ, công ty lớn hơn cần mua giấy phép.
- [VieNeu-TTS](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo): xem điều khoản của model nếu dùng để kiếm tiền.
- Phông [Baloo 2](https://github.com/EkType/Baloo2): [SIL Open Font License](skills/truyenanim/studio/font/OFL.txt).
- Ý tưởng cọ vẽ bút chì và màu nước tham khảo [claude-animation-skill](https://github.com/buildwithhanif/claude-animation-skill) (MIT).
