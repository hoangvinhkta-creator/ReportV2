# ROADMAP — Báo cáo Kinh doanh V2

File này là **trạng thái sống**: mỗi session mới đọc file này TRƯỚC TIÊN để
biết đang ở phase nào, và cập nhật lại đúng phần "Trạng thái hiện tại" khi
kết thúc phiên làm việc. Lý do đầy đủ đằng sau từng quyết định nằm ở
`docs/audit/2026-09-11-audit-reports-tracking.md` — không chép lại ở đây,
chỉ trỏ tới.

Nguyên tắc làm việc: **mỗi phase là một lát cắt dọc**, kết thúc bằng một
thứ deploy được và mở bằng máy thật. Không mở phase kế tiếp khi phase hiện
tại chưa có bằng chứng chạy thật — không phải "code xong", mà là "tự
deploy và tự xác nhận được đúng điều mô tả ở 'Bạn nhìn thấy gì'".

Không cần chờ chủ dự án duyệt trước khi merge (xem `CLAUDE.md` → "Quy
trình Git"): mỗi "Ra khỏi phase khi" dưới đây là điều kiện session TỰ xác
nhận rồi merge thẳng, không phải điều kiện chờ chủ dự án gật đầu. Chủ dự
án xem sản phẩm thật ở thời điểm của họ và yêu cầu repair nếu cần.

---

## Trạng thái hiện tại

**P1 XONG. P2 ĐÃ ĐÓNG (11/09/2026), P3 ĐÃ ĐÓNG (12/09/2026), P4 ĐÃ ĐÓNG
(12/09/2026), P5 ĐÃ ĐÓNG (12/09/2026).** Chi tiết lịch sử đầy đủ của
P2/P3 (LINE, đối chiếu, bố cục) vẫn nằm nguyên bên dưới mục này — phần
trên đây chỉ tóm lại đúng trạng thái ĐANG ĐÚNG hôm nay, không phải nhật
ký từng lượt.

**LƯỢT 28/11/2026 (d) — LỊCH 9H/10H/12H + BÁO CÁO PHÂN TÍCH.** Chủ dự án
chốt: (1) máy Mac nhập sổ bán + sổ mua lúc **9h00** (bỏ 18h00) rồi hiện hộp
thoại Chờ duyệt; **10h00** dựng báo cáo phân tích (`GET /api/phan-tich`,
`engine/src/phan-tich.mjs`) và cho Claude Code viết nhận xét (`POST
/api/phan-tich/nhan-xet` → `bc/quyetdinh/phan-tich/<kỳ>/<ngày>`); **12h00**
đẩy Google Sheet. Máy tắt lúc tới giờ thì lượt kế tiếp chạy bù theo thứ tự.
(2) Cờ báo cáo: dòng lợi nhuận âm (ba loại: bán dưới giá nhập, quà 0đ, hàng
trả lại; chiết khấu gộp đứng riêng) và tỉ suất ≥ 1,3 × hệ số của dòng.
(3) Ô "Giá nhập khác" ở Chờ duyệt gõ theo NGHÌN đồng như cả app (gặp thật:
gõ 13500 bị ghi 13.500 đ). (4) Tên đã "Bỏ qua" mà thiếu giá nay vào nhóm
Giá nhập của Chờ duyệt. (5) "SHOPEE ONLINE" bị loại khỏi nguồn giá mua.

**LƯỢT 28/11/2026 (c) — GIÁ MUA MISA + LUẬT BTL MỚI.** Chủ dự án chốt:
(1) **Sổ chi tiết mua hàng** MISA là nguồn giá DỰ PHÒNG khi Tracking không
có giá ngày bán — đơn giá sau chiết khấu, lần mua gần nhất vào/trước ngày
bán, không có thì để trống (CLAUDE.md, "Nguồn dữ liệu giá";
`engine/src/so-mua.mjs`). `POST /api/tai-so-mua` ghi `bc/mua/<kỳ>` (đè
từng kỳ, luật phủ sóng như sổ bán) rồi dựng bản gọn `bc/gia-mua` (12 lần
mua gần nhất mỗi tên hàng) — bảng đơn chỉ đọc bản gọn. Máy Mac nạp sổ mua
cùng lượt 18h00. Đo tháng 11/2026 trước lượt này: 53 dòng có mã mà thiếu
giá (NO_DATA 19, OUT_OF_STOCK 24, SOURCE_UNAVAILABLE 10).
(2) **BTL**: ĐÈ luật 12/09/2026 "hai dòng về 0". Đơn gốc giữ nguyên ở ngày
bán; dòng trả lại SL −1, doanh số −tiền, giá nhập tra theo NGÀY BÁN GỐC nên
lợi nhuận = −(lãi đơn gốc). Không ghép được đơn gốc → doanh số vẫn trừ, lợi
nhuận để trống, vào Chờ duyệt (gợi ý giá mua MISA gần nhất trước ngày trả).
Dòng trả lại được xếp vào line của NGƯỜI BÁN GỐC (`ganNguoiBanGocBTL`) —
giữ đúng cách quy người của luật cũ. Bảng "MỘT công thức cho mọi dòng" ở
mục P5 bên dưới: dòng "BTL ghép được → 0" nay là "gốc dương, dòng trả âm
đúng phần lãi gốc".

---

**LƯỢT 28/11/2026 (b) — MÀN CHỜ DUYỆT + GỢI Ý.** Chủ dự án chốt: (1) máy
được GỢI Ý mã / hãng / ngành cho tên đang trong hàng chờ, nhưng không bao
giờ tự ghi (CLAUDE.md, mục Khớp mã); (2) sau lượt nhập sổ 18h00, máy Mac
hiện hộp thoại "Có N mục chờ duyệt" — một nút mở thẳng
`reports.tinphatcrm.com/#cho-duyet`; (3) gồm cả duyệt lệch giá nhập CRM.
`GET /api/cho-duyet?ky=` (chỉ đọc, dựng bằng đúng `dungBangDonHang` của tab
[Tổng hợp]) → Engine `hangChoDuyet` (`engine/src/cho-duyet.mjs`) gom ba
nhóm: gán mã (gom theo tên, gợi ý tối đa 3 mã, cờ `chac`), phân loại (tên đã
"bỏ qua" mà thiếu hãng/ngành), giá nhập (dòng lệch CRM / sổ thiếu mà CRM có
/ cả hai thiếu). Mỗi nút Duyệt đi đúng đường sửa tay đang có
(`/api/gan-ma`, `/api/phan-loai`, `/api/sua-dong`); đường ghi MỚI duy nhất
là `POST /api/cho-duyet/giu-gia` → `bc/quyetdinh/giu-gia/<kỳ>/<khoá dòng>`
cho "Giữ giá sổ" (ẩn khi hai con số còn y như lúc bấm). Bộ kiểm:
`kiem/cho-duyet.js`.

---

**LƯỢT 28/11/2026 — NHẬP SỔ TỰ ĐỘNG 18H00, ĐẨY SHEET CHẠY NGAY SAU ĐÓ.**
Chủ dự án chốt: (1) máy Mac tự tải "Sổ chi tiết bán hàng" từ MISA (Xuất
Excel dạng DỮ LIỆU — dạng mẫu in có đầu trang công ty, sai bố cục) và tải
lên màn Nhập sổ lúc 18h00; máy tắt thì 9h00 sáng hôm sau; ngày 1–5 nhập
thêm tháng trước. Script nằm ở `~/ReportV2/tu-dong/` trên máy chủ dự án,
NGOÀI repo (`.git/info/exclude`) vì giữ phiên đăng nhập MISA và report.
(2) BỎ cron 17h30 (`crons = []`) — nó chạy trước 18h00 nên Sheet luôn
chậm một ngày. Sau lượt nhập sổ, script hỏi `GET /api/day-sheet/ke-hoach`
(kỳ hiện tại + kỳ trước × mọi line theo `bc/quyetdinh/line.thu_tu`) rồi gọi
`POST /api/day-sheet` từng cặp, mỗi cặp một request. Khác cron cũ một chỗ:
lỗi KHÔNG phải của Google (nguồn giá/KPI hỏng) không còn ghi `day_loi` lên
Firebase — script báo bằng thông báo trên máy Mac và nhật ký.

---

**LƯỢT 29/09/2026 (b) — BỎ NÚT SỬA; BẤM THẲNG VÀO Ô.** Cột "Sửa" bỏ (bảng
20 → 19 cột). Quản trị bấm vào ô Giá nhập hoặc Nơi nhập là mở sửa cả hai ô
của dòng, con trỏ đặt đúng ô vừa bấm; rời dòng tự lưu như cũ. Quản lí không
bấm được. Nút Xoá giữ nguyên.

---

**LƯỢT 29/09/2026 — BONUS LÊN GOOGLE SHEET.**

Trước lượt này lượt đẩy Sheet không mang bonus (bonus là tiền của ĐƠN, Sheet
ghi từng DÒNG HÀNG) → Lợi nhuận/Quy đổi trên Sheet thấp hơn app đúng bằng
tổng bonus. Nay mỗi đơn có bonus thêm một dòng ngay dưới các dòng hàng: D
"Bonus" · H lý do (ngay cạnh ô tiền — chủ dự án chỉ) · I tiền · J quy đổi.
B và E để trống — chủ dự án xác nhận hàng 1 và Summary chỉ dùng B, E, I, J.

---

**LƯỢT 28/09/2026 (c) — ĐỐI CHIẾU CRM TÁCH THEO NHÂN VIÊN.**

Chủ dự án chốt sau khi nhìn số thật (245 khớp · 110 chưa khớp · 1.031 không
có CRM · 226 đơn CRM không có trên sổ, cả mớ nằm ở tab [Tổng hợp]):

1. Tab [Tổng hợp] BỎ hẳn dòng tổng kết CRM và danh sách "Đơn CRM không có
   trên sổ" — trả chỗ cho biểu đồ như cũ.
2. Chỉ đối chiếu ba line có người lên đơn qua CRM. Bảng người ↔ line nằm ở
   `doi-chieu-crm.mjs::LINE_THEO_NGUOI_CRM` (Ly → Tổng kho, Kiên → Tân Á,
   Tâm → Tín Phát), khoá theo tên người dùng CRM đã bỏ dấu. Line khác không
   còn nhãn "Không có CRM".
3. Danh sách "Đơn CRM không có trên sổ" hiện ở TAB LINE của đúng người ấy.
   "Có trên sổ" hỏi CẢ KỲ (Gateway đưa `khoa_ca_ky`), không chỉ bảng đang lọc.

---

**LƯỢT 28/09/2026 (b) — BONUS ĐIỀU HOÀ TỰ ĐỘNG.**

Ba line Tín Phát · Tổng kho · Tân Á: mỗi sản phẩm ngành "Điều hoà" trong đơn
được cộng sẵn 50.000 đ bonus lợi nhuận, lý do "KHBH" (3 máy = 150.000 đ).
Engine tính LÚC ĐỌC (`bonus.mjs::bonusMacDinh`), không ghi xuống Firebase —
đổi ngành/SL/BTL là con số tự đổi theo. So tên ngành bỏ dấu ("hoà"/"hòa").
Quyết định tay trong `bc/quyetdinh/bonus` luôn THẮNG, kể cả "bỏ bonus": đơn
có bonus tự tính mà bị xoá trắng ô bonus thì Gateway ghi bản ghi `tat: true`
chứ không xoá (xoá là bonus tự tính mọc lại). Màn hình in nghiêng bonus tự
tính, `title` nói rõ "tự động: N sản phẩm điều hoà".

---

**LƯỢT 28/09/2026 — ĐỐI CHIẾU ĐƠN CRM ↔ SỔ (cột "CRM" + bộ lọc).**

Report đọc đơn bên CRM (Firebase `tinphatcrm-b71e7`, project KHÁC) qua số
BH (`orders/<id>.misa` = số chứng từ MISA) và so từng dòng. Chủ dự án chốt
trước khi code:

1. Dòng ghép theo **mã bảng giá**; dòng sổ chưa có mã thì theo **tên hàng
   MISA** (`misaName` bên CRM). Phép BẰNG, không đoán. Cùng mã nhiều dòng
   thì cộng SL rồi mới so.
2. So cả **giá nhập** — mục đích là bắt nhân viên khai sai, hoặc thuật toán
   Report chạy sai.
3. Lệch là lệch **tuyệt đối**.
4. **Chiết khấu cả đơn** CRM so với dòng "Chiết khấu" của sổ.
5. Đối chiếu **chéo**: sổ có mà CRM không (nhãn "Không có CRM" trên đơn),
   CRM có mà sổ không (danh sách đóng sẵn ở tab [Tổng hợp] — tab line không
   có, vì CRM không biết line).

**Bổ sung cùng ngày — GHÉP THEO SỐ** (gặp thật BH74058: sổ `AWM8-316K B`,
CRM `AWM8-316K(B)`, SL · giá nhập · giá bán trùng từng đồng mà vẫn bị "Ngoài
CRM"). Sau hai lượt theo mã và tên, Engine ghép tiếp trong cùng một đơn:
(3) dòng trùng đủ SL + giá bán + giá nhập; (4) mỗi bên còn ĐÚNG một dòng thì
là nhau, so như thường. Còn lại (lệch số dòng, hoặc ≥2 dòng mỗi bên mà số
không trùng) mới là "Ngoài CRM". Dòng ghép kiểu này mang `khac_ma`: màn hình
chấm một dấu xám, `title` nói đủ hai mã, KHÔNG tính là chưa khớp.

Màn hình: cột "CRM" ngay sau Số BH (bảng 19 → 20 cột), ba icon SL · giá nhập
· giá bán (mờ = khớp, đỏ = lệch, vàng = thiếu số một bên), rê chuột thấy hai
con số; nút lọc trên đầu cột chỉ hiện ĐƠN chưa khớp. Chỉ Quản trị thấy (cùng
luật mọi cảnh báo khác). Tự cập nhật: màn hình hỏi `GET /api/doi-chieu-crm`
mỗi phút; Gateway so dấu vân CRM, trả `khong_doi` hoặc bảng mới. Chỉ đối
chiếu từ kỳ 09/2026 (`MOC_DOI_CHIEU_CRM` — CRM mới tự nhận số BH từ Đợt 9).

**VIỆC TAY CHỦ DỰ ÁN PHẢI LÀM, không có thì băng đỏ "Chưa đối chiếu được với
CRM" (bảng vẫn chạy):** (a) tạo service account của project CRM, đặt secret
`CRM_SA_EMAIL`/`CRM_SA_KEY` cho `reportv2-gateway`; (b) dán `database.rules.json`
mới của repo CRM (thêm `.indexOn` misa/expectDeliver/created cho `orders`)
vào Firebase Console của CRM → Publish.

Hai lượt merge đúng bẫy số 4: PR #118 (Engine `doi-chieu-crm.mjs`) trước,
Gateway (`src/crm.js`, `/api/doi-chieu-crm`) + màn hình sau.

---

**LƯỢT 27/09/2026 (b) — TẢI LẠI SỔ KHÔNG CÒN KHOÁ DÒNG ĐÃ SỬA TAY; KHÔI PHỤC DÒNG ĐÃ XOÁ.**

Gặp thật: `BH74940` nhân viên gõ giá bán 24.500 thay vì 27.500, sửa sổ
MISA rồi tải lại mà màn hình vẫn 24.500. Nguyên nhân: `doiChieuKy` KHOÁ CẢ
DÒNG hễ dòng ấy có một quyết định tay (sửa giá nhập, nơi nhập, hoặc xoá),
nên giá bán/số lượng/ngày của nó không bao giờ theo sổ nữa. Chủ dự án chốt
(được hỏi giữa "chỉ giữ phần đã sửa" và "giữ khoá cả dòng + nút nhận số mới"):

1. **Dòng còn trong file mới → LUÔN lấy bản mới.** Quyết định tay nằm ở
   nhánh riêng và áp LÚC ĐỌC, nên giá nhập / nơi nhập đã sửa vẫn nguyên.
   Dòng sửa tay mà BIẾN MẤT khỏi file mới thì vẫn giữ lại + cảnh báo như cũ.
   Dòng đã bị khoá trước lượt này cần **tải lại sổ một lần** để nhận số mới.
2. **Dòng đã xoá có đường về**: nút "Dòng đã xoá (N)" đóng sẵn dưới bảng
   đơn, mỗi dòng một nút [Khôi phục] (rút lại quyết định xoá). Engine trả
   danh sách ở `tom_tat_sua_tay.da_xoa`. Hộp xác nhận xoá trước đây hứa một
   nút khôi phục không tồn tại — đã sửa câu.

---

**LƯỢT 27/09/2026 — XUẤT EXCEL FORM LG (tab Kích hoạt bảo hành).**

Nút [Xuất Excel] ở tab LG, theo đúng file mẫu `import_sellout_template.xlsx`
của cổng LG (một sheet, chín cột, tiêu đề nguyên văn). Câu trả lời chủ dự
án chốt trước khi code:

1. **Dòng nào** → chỉ dòng CHƯA tick của **tháng đang xem**; mỗi IMEI một
   dòng trong file.
2. **Mapping** → Store Code luôn `EASV8721` · Model = cột Mã sản phẩm ·
   Serial No = IMEI · End User Cell = SĐT · Sell Out Date = ngày BẤM XUẤT
   theo giờ VN, ghi thành CHỮ `yyyymmdd` (không phải công thức `TODAY()`) ·
   các cột còn lại để trống.
3. **Dòng thiếu IMEI** → bỏ, không xuất, không tick. Thiếu MỘT PHẦN (SL 2,
   1 IMEI) cũng bỏ trọn, vì tick là tick cả dòng.
4. **Model kích hoạt tay** (chương trình đặc biệt) → danh sách lưu trên
   máy chủ ở `bc/quyetdinh/bao-hanh/LG/model_loai_tru`, **cả hai vai** sửa
   được, **chỉ LG**. So NGUYÊN MÃ, không tiền tố. Dòng thuộc model này mang
   nhãn "kích hoạt tay" trên bảng và không vào file.
5. **Sau khi xuất** → **tự tick** những dòng đã vào file, ghi một lượt
   PATCH TRƯỚC khi trả file. Lỗi thì Quản lí bật "Hiện cả đã kích hoạt" và
   bỏ tick.

Hai lượt merge, đúng bẫy số 4: PR #115 (Engine) trước, Gateway
(`POST /api/bao-hanh/xuat`, `POST /api/bao-hanh/loai-tru`) + trang tĩnh
(`public/ghi-xlsx.js`, bộ ghi .xlsx tự viết, không nới CSP) sau.

---

**LƯỢT 19/09/2026 — TAB THỨ HAI: [Kích hoạt bảo hành].**

Chủ dự án yêu cầu một tab ĐỘC LẬP, ngang hàng với toàn bộ thứ đang có
(nay gọi tên là tab **[Báo cáo bán hàng]**). Không thuộc phase nào của
lộ trình chín phase — đây là một nhánh việc mới, và nó đi đúng kỷ luật
"một lát cắt DỌC" của `CLAUDE.md`.

Nó KHÔNG phải một cách xem doanh số khác. Nó là một **danh sách việc**:
mỗi dòng còn ở đó nghĩa là còn một cái máy ngoài đời chưa được kích hoạt
bảo hành trên cổng của hãng. Mười tab con theo hãng (Samsung · LG · Sony
· Funiki · Toshiba · Panasonic · Casper · Hitachi · Daikin · Sharp), mỗi
tab có: thông tin đăng nhập cổng hãng, hướng dẫn kích hoạt từng bước
(chữ + ảnh), và bảng máy chưa kích hoạt của tháng đang chọn.

**Tám câu hỏi đã hỏi chủ dự án trước khi gõ dòng code đầu (19/09/2026),
và câu trả lời — đây là chỗ tra khi ai đó muốn đổi một trong số chúng:**

1. **Mật khẩu cổng hãng để ở đâu** → `bc/quyetdinh/bao-hanh/<hãng>`, tức
   CẢ HAI VAI đọc thẳng được từ Realtime Database. Chủ dự án chọn sau khi
   được nói rõ hệ quả ấy, và được hỏi giữa ba phương án (nhánh đóng kiểu
   `bc/khach`, nhánh đóng chỉ quantri xem, hay để chung `bc/quyetdinh`).
   Đây không phải khoá hạ tầng — khoá hạ tầng vẫn chỉ nằm ở Secret của
   Worker.
2. **Ảnh hướng dẫn để ở đâu** → **R2**, bucket **`reportv2`** (hỏi giữa
   R2 / base64 trong Firebase / Firebase Storage). Tên đề xuất ban đầu
   `reportv2-huongdan` bị Cloudflare từ chối, chủ dự án tạo `reportv2`
   ngày 19/09/2026 — bucket dùng CHUNG cho cả app, nên khoá ảnh mang tiền
   tố tên hãng để thứ khác bỏ vào sau không đụng nhau. Ảnh không bao giờ
   đi thẳng từ R2 ra trình duyệt: mọi lượt xem qua
   `GET /api/bao-hanh/anh`, đòi token như mọi đường khác.
3. **Dòng chưa khớp mã bảng giá (không có hãng)** → **CHỈ mười tab**,
   không thêm tab "chưa rõ hãng", và KHÔNG đoán hãng từ tên hàng
   (CLAUDE.md cấm bộ phân loại thương hiệu thứ hai). Hệ quả: chúng không
   thuộc tab nào — nên Engine **ĐẾM** chúng (`chua_ro_hang`) và màn hình
   nói thẳng ra. Một cái máy biến mất khỏi danh sách việc trong im lặng
   là đúng lớp lỗi tab này sinh ra để chặn.
4. **Dòng nào vào danh sách** → mọi dòng bán thật của hãng, **kể cả dòng
   chưa có IMEI** (ô IMEI để trống báo vàng — thiếu IMEI cũng là một
   việc phải làm). Loại: chiết khấu, phụ phí cố định, bán trả lại. GIỮ
   quà tặng 0 đồng — nó vẫn là một cái máy có bảo hành.
5. **Bộ lọc tháng** → **dùng chung kỳ** với tab Báo cáo. Hàng năm/tháng
   vì vậy dời ra NGOÀI `#manBaoCao`; không có bộ chọn tháng thứ hai.
6. **Phân quyền** → cả hai vai TICK được (việc hằng ngày), chỉ `quantri`
   sửa User/Pass và các bước hướng dẫn (cả phòng đọc theo một bản).
7. **Tick nhầm** → công tắc "Hiện cả N máy đã kích hoạt" ngay trong tab,
   bỏ tick được. Không phải mở Console.
8. **Dòng số lượng > 1** → **một nút tick cho cả dòng**; cột Số imei
   liệt kê đủ các IMEI của dòng đó.

**LƯỢT 19/09/2026 (h) — MỞ KHOÁ TAB THÁNG CHƯA TỚI.**

Chủ dự án chốt: *"các Tab tháng chưa đến (ví dụ tháng 10-11-12) hãy unlock
cho tôi, bảng tổng hợp ghi rõ (Số liệu cùng kì năm trước), còn biểu đồ thể
hiện chỉ có số liệu năm trước […] để khi cần tôi có thể xem được xu hướng
sắp tới luôn"*.

**Ba trạng thái của một nút tháng**, và chúng khác hẳn nhau:

| | mở được | bảng hiện gì |
|---|---|---|
| có sổ | ✔ | số thật của tháng ấy |
| **chưa tới** | ✔ (mới) | số **cùng kỳ năm trước**, chỉ đọc |
| đã qua, chưa có sổ | ✘ | — |

Tháng đã qua mà chưa có sổ **vẫn khoá**: ở đó "chưa tải lên" là một việc
còn nợ, và hiện số năm ngoái là giấu mất việc ấy. Tháng ĐANG diễn ra cũng
không bị thay nguồn, dù sổ mới đổ một nửa — số của nó là số thật.

**Gateway thay nguồn, không phải màn hình.** `layDonHang` thấy kỳ chưa tới
thì dựng bảng của `namTruoc(ky)` và trả về `ky` (kỳ người dùng hỏi) +
`ky_so_lieu` (kỳ số đến từ) + `la_ky_tuong_lai` + `chi_doc` — bốn trường
riêng, không một trường nhập nhằng. Để màn hình tự quyết "lấy số của kỳ
nào" là một luật nghiệp vụ lọt ra trình duyệt, và là hai lượt gọi cho một
bảng.

**Múi giờ là chỗ dễ hỏng nhất.** Worker chạy UTC, Việt Nam UTC+7. Không
cộng 7 tiếng thì suốt 7 tiếng đầu mỗi ngày mùng 1, tháng đang mở bị xếp
nhầm thành "chưa tới" và bảng đơn thật của nó biến thành số năm ngoái.

**Chốt ghi nằm ở Gateway, không ở màn hình** (`chanKyTuongLai`, sáu đường
ghi theo kỳ). Màn hình đã ẩn hết nút, nhưng màn hình thì sửa được bằng
Console — và một quyết định ghi vào `bc/quyetdinh/dong/2026-12` nằm im ở
đó cho tới khi tháng 12 về rồi bất ngờ áp lên sổ thật. Đây là ca hỏng đắt
nhất của lượt này, và nó hỏng trong im lặng.

**Hai biểu đồ.** Sức khoẻ KHÔNG phải sửa gì để vẽ đúng — `diemNay` rỗng
thì nó tự chỉ vẽ đường xám của năm trước; thứ phải sửa là chú giải, vì kể
tên một đường không có trên hình là mời người đọc đi tìm nó. Cơ cấu thì
cần `chi_ky_truoc` từ Engine: nhận ra bằng DỮ LIỆU (kỳ này không có đồng
nào, kỳ năm trước có), không bằng ngày tháng — Engine không biết hôm nay
là ngày mấy và không cần biết. Thiếu cờ ấy thì mẫu số là 0 và biểu đồ báo
"chưa có dòng hàng nào" đúng vào lúc nó có đủ số để vẽ.

---

**LƯỢT 19/09/2026 (g) — TRÌNH PHÂN LOẠI THỦ CÔNG.**

Chủ dự án chốt: *"đối với các trường hợp chưa phân loại, tạo cho tôi trình
phân loại thủ công: bấm vài kí tự sẽ hiện ra gợi ý để chọn hãng, còn ngành
hàng thì trình chọn cố định các ngành có sẵn"*.

**Vì sao cần, khi đã có màn gán mã.** Gán mã trả lời câu "câu tên này là
mặt hàng NÀO trên bảng giá", và kéo theo cả giá vốn. Nhưng có những câu
tên KHÔNG có mặt hàng nào để chỉ vào: hàng đã rút khỏi bảng giá, hàng của
kỳ cũ, hàng mà chốt NB-2 bên Tracking từ chối cho ghi vì nó đang là dòng
tồn kho hoạt động. Người dùng bấm "bỏ qua", và dòng ấy ở lại cột NONE mãi.
Đo trên 01/2025: phân loại mới phủ chừng một phần ba.

Nên đây là đường THỨ HAI, hẹp hơn: không cho ra mã, không cho ra giá vốn,
không đụng `inv/map`. Nó trả lời đúng hai câu — hãng nào, ngành nào.

**Bốn kỷ luật, đều có bài kiểm ghim** (`kiem/phan-loai.js`,
`kiem/phan-loai-gateway.js`):

1. **Mã bảng giá luôn thắng.** Bảng giá là nguồn dùng chung của ba app;
   một bảng riêng của Báo cáo mà đè được lên nó là hai app nói hai câu
   khác nhau về cùng một mặt hàng, và không ai biết cho tới lúc số lệch.
2. **Khoá là `khoaTenHang`** — ĐÚNG công thức khoá của `inv/map`, dùng lại
   chứ không viết bản thứ hai. Quyết định về MỘT MẶT HÀNG (CLAUDE.md) nên
   nó áp cho mọi kỳ. Khoá theo DÒNG là bắt trả lời cùng một câu hỏi bốn
   mươi lần một tháng.
3. **Mồ côi được đếm và giữ**, tự áp lại khi dòng xuất hiện trở lại.
4. **Danh sách vẫn ĐÓNG.** CLAUDE.md cấm bộ phân loại thương hiệu thứ hai,
   và một ô gõ tự do CHÍNH LÀ một danh sách thứ hai — chỉ là nó lớn lên
   mỗi lần một dòng mà không ai thấy. Nên người dùng CHỌN, và **máy chủ
   đối chiếu lại** danh sách ấy lúc ghi (màn hình thì sửa được bằng
   Console). Chuỗi ghi xuống là chuỗi CHÍNH TẮC của bảng giá: "samsung"
   ghi nguyên là một hãng thứ mười một không có màu.

**Nhánh mới:** `bc/quyetdinh/phan-loai/<khoá tên hàng>` → `{hang, nganh}`.

**Một chỗ lệch với lời chủ dự án, cố ý:** hai ô bấm THẲNG được, không phải
bấm [Sửa] trước. Hai ô luôn được trả lời cùng lúc (nhìn tên hàng là biết
cả hãng lẫn ngành), nên một lớp phủ làm cả hai — bấm ô nào thì ô đó được
đặt con trỏ trước. Bấm thẳng cũng đúng lối ô "Mã sản phẩm" ngay bên cạnh
trong CÙNG bảng ấy vẫn làm từ P4. Nếu chủ dự án muốn giấu sau nút [Sửa]
thì đổi lại là một lượt nhỏ.

---

**LƯỢT 19/09/2026 (e) — bốn chỗ chủ dự án chốt lại sau lượt mở thứ hai.**

Vẫn là biểu đồ cơ cấu, vẫn là những thứ chỉ lộ ra khi nhìn hình thật.

1. **Nút [Chỉ phần đã phân loại] lên hàng trên; hai dòng độ phủ dưới
   biểu đồ bỏ đi.** Cả hai ăn mất hai dòng chiều cao của một khối vốn đã
   chật, trong khi nửa phải của hàng tiêu đề vẫn bỏ không. Con số độ phủ
   KHÔNG mất — nó vào một dòng ở đáy card, và cảnh báo "hai tháng lệch
   độ phủ" thành một chip ngắn cạnh nút. Bỏ hẳn hai thứ ấy là biểu đồ so
   hai tháng gán mã khác nhau mà không nói (CLAUDE.md).
2. **Một hãng MỘT màu ở mọi cột — không biến thể sắc độ.** Bảng màu của
   lượt (d) đã đúng; chỗ sai còn lại là CSS làm nhạt cả cột năm trước
   (`opacity: .48`). Tiện cho việc phân biệt hai tháng, nhưng nó đúng là
   một biến thể sắc độ: mảng Samsung ở cột phải không ra đúng màu
   Samsung. Nay hai cột tô y hệt nhau, và tín hiệu "tháng nào" chuyển
   sang hai thứ XÁM, không đụng bảng màu hãng: **vạch chân cột** (đậm =
   tháng này, nhạt = cùng kỳ) và **số tỉ trọng riêng dưới từng cột**.
   Vạch chân vẽ cả khi cột cao 0 — một ngành năm nay không bán gì vẫn
   phải thấy được chỗ nó đứng.
3. **Ruột cột xếp LỚN → BÉ từ đáy lên.** Bản trước xếp theo thứ hạng
   tính trên TỔNG HAI THÁNG, để hai cột cạnh nhau cùng thứ tự. Về lý thì
   gọn; về mắt thì mỗi cột riêng lẻ trông lộn xộn, vì một hãng lớn của
   tháng này có thể đứng dưới một hãng nó lớn gấp năm lần chỉ vì năm
   ngoái hãng kia bán mạnh. Nay **mỗi cột tự xếp theo giá trị của chính
   nó** (Engine, `themCot`). Cái mất đi là "hai cột cùng thứ tự"; cái
   giữ lại — và là cái thật sự khiến hai cột so được với nhau — là cùng
   TẬP hãng và một màu cố định cho mỗi hãng. Mắt dò theo màu, không dò
   theo vị trí. Bài kiểm đổi theo: từ "thứ tự khớp hai tháng" sang "cùng
   tập hãng" + "mỗi cột xếp lớn → bé".
4. **Card không có thanh trượt.** Danh sách hãng chia hai cột bằng
   `grid` (không phải `column-count`: cột báo chí xếp dọc thì ô màu hai
   cột lệch nhau, mà chủ dự án chốt "các ô màu phải nằm trên cùng 1
   trục"), hàng thấp hơn, card rộng thêm 44px, và ba câu nhắc dài rút
   còn một cụm ngắn. Hai nhãn phụ: *"Hãng nhỏ, đã gộp"* → **Hãng nhỏ**,
   *"Chưa gán mã (NONE)"* → **None**.

---

**LƯỢT 19/09/2026 (d) — sửa bố cục biểu đồ cơ cấu, sau khi mở thật.**

Chủ dự án gửi ảnh: *"kích thước, bố cục biểu đồ đang quá nhỏ… thừa các
khoảng trắng"*. Hai nguyên nhân, cả hai là lỗi của lượt (c):

1. **Khung SVG sai tỉ lệ.** `viewBox` khai cứng 1000×420 rồi để
   `preserveAspectRatio` tự lo — khung thật của cột phải có tỉ lệ khác
   hẳn, nên trình duyệt thu hình cho vừa một chiều rồi chừa hai dải
   trắng ở chiều kia. Biểu đồ doanh số bên trái KHÔNG bị, vì nó đã đo
   khung rồi tính lại `viewBox` từ P2(b); lượt (c) quên làm đúng việc ấy.
2. **Trục dọc cứng 0–100%.** Lý do viết hồi ấy — *"co trục là mọi tháng
   trông giống nhau"* — nghe hợp lý nhưng sai trên dữ liệu thật: với
   8–11 ngành thì KHÔNG ngành nào chiếm quá chừng 35%, nên ⅔ phía trên
   là khoảng trắng vĩnh viễn. Nay trần = làm tròn lên bội số 5% ngay
   trên cột cao nhất (của CẢ HAI tháng), sàn 20%.

⚠️ **Bài học chung cho hai cái trên:** cả hai đều là quyết định "nghe
hợp lý" mà chỉ sai khi nhìn hình thật. Biểu đồ mới phải được MỞ BẰNG MÁY
THẬT trước khi coi là xong — `npm test` xanh không nói gì về khoảng
trắng.

**Bố cục mới chủ dự án chốt:** biểu đồ dồn sang trái, bên phải là một
**card**. Chưa bấm gì thì card LÀ chú giải màu; bấm một mảng thì nó hiện
doanh số + số máy của đúng mảng ấy, tháng này so cùng kỳ, kèm tỉ trọng.
**Bỏ nút [Số máy]** — chỉ tiêu ấy nay sống trong card, cạnh doanh số của
cùng một mảng, đọc một lượt thay vì bấm qua lại hai biểu đồ.

**Màu: MỘT bảng cho cả app** (`public/mau-hang.js`). Bản (c) băm tên hãng
ra một trong mười hai màu — về lý thì cùng tên ra cùng màu, về mắt thì
hai hãng đụng cùng một ô băm là chuyện thường, và khi ấy hai mảng cùng
màu KHÔNG phải cùng một hãng. Nay bảng khai tường minh mười hãng, và
**chấm màu ấy gắn luôn lên hàng tab của màn Kích hoạt bảo hành** (chủ dự
án chốt). `kiem/mau-hang.js` đối chiếu mười khoá của bảng với
`HANG_BAO_HANH` của Engine — đó là thứ giữ cho ngoại lệ "màn hình được
gõ tên hãng" không âm thầm trôi.

**Nhãn ngành** (chủ dự án chốt): gộp *"lọc không khí"* + *"hút ẩm"* →
**LKK**; *"Gia dụng - X"* → **Gia dụng**; cột chưa gán mã → **NONE**.
Bảng ở Engine (`GOP_NGANH`), khớp trên chuỗi đã chuẩn hoá nên không phải
biết trước từng cái đuôi. Đây là phép GỘP: số của hai ngành cộng lại, và
cột gộp mang `ten_goc` để rê chuột nói ra nó gồm những gì.

---

**LƯỢT 19/09/2026 (c) — biểu đồ CƠ CẤU NGÀNH HÀNG × HÃNG.**

Chủ dự án hỏi: dữ liệu hãng/ngành hàng có đủ để dựng biểu đồ so cùng kỳ
như doanh số không? Kiểm khả thi trước, rồi mới code.

**Một lượt tôi kết luận sai, ghi lại để không ai lặp lại:** tôi nói
"9/2025 không có dòng hàng", dựa vào chính file này (mục P6 cũ: *"nút
tháng chỉ liệt kê kỳ CÓ DÒNG HÀNG, từ 08/2026"* và chốt *"không bơm
ngược dòng hàng cho 20 kỳ legacy"*). **Cả hai câu ấy đã cũ.** Chủ dự án
gửi ảnh màn hình: T1/2025 bấm được, đủ mười hãng có số. Dòng hàng có từ
**01/2025**.

Bài học cho session sau: hàng nút Năm/Tháng đọc THẲNG từ `bc/dong`, nên
**nó mới là danh sách thật** — chính xác hơn mọi câu trong file này. Hỏi
chủ dự án nhìn màn hình mất 5 giây; suy từ tài liệu mất một lượt sai.

**Biểu đồ chủ dự án mô tả:** cột chồng. Trục ngang = nhóm ngành hàng,
trục dọc = % cơ cấu. *"Tháng 8, tủ lạnh chiếm 50% → cột cao 50%. Trong
cột, tủ lạnh Samsung chiếm 50% → màu Samsung tô 50% diện tích cột."* Gam
**pastel**; hãng tỉ trọng quá nhỏ gộp thành "Khác", rê chuột thấy đủ. So
cùng kỳ: **hai cột đứng cạnh nhau**.

**Bảy điểm đã chốt:**

1. **Top 8 ngành** + một cột "Khác" (`category_label` của Tracking là
   danh sách mở, trục có thể dài vài chục cột).
2. Hãng **dưới 5%** của ngành gộp thành mảng "Khác" — nhưng GIỮ đủ danh
   sách bên trong để rê chuột đọc được.
3. Dòng chưa gán mã → **cột xám "Chưa phân loại"**, cao đúng tỉ trọng
   thật, cuối trục. Cộng nút **[Chỉ phần đã phân loại]** (mặc định TẮT)
   cho tháng còn phủ thấp. Đo thật 01/2025: 797 máy đã phân loại / 1.575
   dòng chưa — cột xám sẽ át biểu đồ tới khi gán thêm mã.
4. Hai chỉ tiêu **Doanh số** và **Số máy**, một nút chuyển.
5. Phạm vi **toàn công ty** (Dashboard ở tab [Tổng hợp]).
6. Đặt ở **nửa PHẢI Dashboard**, chỗ cụm ô xu hướng theo Line bỏ lại.
7. **Cụm ô xu hướng theo Line DỜI về tab của từng line**, ngay TRÊN bảng
   đơn. Ở Dashboard nó trả lời "so mười line với nhau" — câu hỏi hiếm;
   ở tab một line câu hỏi luôn là "line NÀY lên hay xuống".

**Chỗ dễ hỏng nhất, và cách chặn:** hai cột cạnh nhau chỉ đọc được nếu
chúng cùng một trục và mảng cùng màu là cùng một hãng. Nên danh sách
ngành + danh sách hãng chốt MỘT LẦN cho cả hai tháng, **xếp hạng theo
TỔNG HAI THÁNG** (xếp theo riêng tháng này thì hãng bán mạnh năm ngoái
mà năm nay nghỉ rơi vào "Khác" — đúng hãng người ta mở biểu đồ ra tìm).
Màu gán theo **vân tay của TÊN hãng**, không theo vị trí trong cột.

**Và một con số giữ cho biểu đồ không nói dối:** `do_phu` — % doanh số
đã phân loại — luôn ghi dưới biểu đồ, kèm cảnh báo khi hai tháng lệch
từ 15 điểm trở lên. Thiếu nó thì so tháng gán kỹ với tháng gán ít là bịa
ra một mức tăng trưởng.

Hai lượt merge, đúng bẫy số 4: PR #106 (Engine) trước, Gateway + trang
tĩnh sau. Cơ cấu LUÔN theo THÁNG, kể cả khi biểu đồ trái đang ở đơn vị
[Tháng]/[Quý] — "cơ cấu của cả năm" là một câu hỏi khác.

---

**LƯỢT 19/09/2026 (b) — mốc 09/2026 tách làm đôi: khớp mã mọi kỳ.**

Chủ dự án hỏi: tháng trước 09/2026 chưa cần giá vốn, nhưng khớp mã với
bảng giá Tracking **chỉ để phân loại hãng + ngành hàng** thì có được
không? Kiểm tính khả thi trước, rồi mới code.

**Kết luận: được, và cổng chặn nằm gọn đúng ba chỗ.** `MOC_KHOP_MA` đang
gánh HAI việc bằng một con số — "có khớp mã không" và "có giá vốn theo
ngày không". Gộp được là vì hồi 12/09/2026 khớp mã CHỈ để ra giá vốn.
Vế ấy hết đúng từ tab [Kích hoạt bảo hành].

```
MOC_GIA_VON = "2026-09"   chỉ còn gánh giá vốn
kyCoGiaVon()              thay kyCoKhopMa()
khopMaChoBangDon()        bỏ cổng chặn — chạy ở MỌI kỳ
```

**Giá vốn không lọt vào kỳ cũ**, chặn ở hai chỗ khác: `maCanGiaVon` trả
rỗng (và `docMinNgay` thấy rỗng thì trả về ngay, KHÔNG đi mạng — nên
**không thêm một lượt gọi `min-ngay` nào**), còn `dungBangDonKemMa` đòi
`minNgay && kyCoGiaVon(ky)`. Vế thứ hai bắt buộc: danh sách mã rỗng cho
ra một đối tượng RỖNG chứ không phải `null`, mà rỗng vẫn truthy.

**Giá phải trả:** mỗi lượt mở một tháng cũ thêm **một lần tải bảng giá
Tracking (~400 KB)** — đúng lượt tải mà tháng hiện tại vẫn đang trả.

**Ba hệ quả, chủ dự án duyệt trước khi code:**

1. **Ba con số của kỳ cũ dịch đi** — Số sản phẩm, Tổng giá bán, Doanh số
   chưa rõ nguồn — vì dòng phụ phí cố định (vận chuyển / lắp đặt / chênh
   VAT) thôi bị đếm là hàng hoá. Đây là **sửa đúng**: số cũ mới là số
   sai. Doanh số, số đơn, lợi nhuận, quy đổi, lương KHÔNG đổi.
2. **Hàng chờ gán mã hiện ở cả kỳ cũ** (chốt: "hiện, để gán dần") — một
   lượt gán tên hàng ghi vào `inv/map` và ăn cho MỌI kỳ, nên công gán
   không bị phí.
3. **Có dòng không bao giờ gán được:** model bán 2025 mà nay đã xoá khỏi
   bảng giá thì không khớp, và màn gán tay chỉ cho chọn mã ĐANG có. Những
   dòng ấy nằm lại "chưa rõ hãng" tới khi mã được thêm lại bên Bảng giá.

**KHÔNG đi theo khớp mã, có chủ ý** (cả hai vẫn buộc vào `co_gia_von`):
ô tick "gia dụng" (chỉ đổi hệ số quy đổi — bấm ở kỳ cũ không đổi con số
nào đang hiện) và hai nút Sửa/Xoá dòng (sửa Giá nhập · Nơi nhập, hai thứ
kỳ cũ không có).

Cờ `trong_pham_vi_ma` đổi tên thành **`co_gia_von`** — tên cũ nói "kỳ này
có được khớp mã không", mà nay mọi kỳ đều được. `kiem/bao-hanh-man-hinh.js`
mục H chốt lượt đổi tên không bị làm nửa vời (cờ cũ luôn `undefined`, tức
luôn khác `false`, tức mọi lời nhắc lặng lẽ biến mất).

Hai lượt merge, đúng bẫy số 4: PR #104 (Engine) trước, Gateway + trang
tĩnh sau. Engine giữ `kyCoKhopMa` làm **RPC-cửa-lùi** cho bản Gateway cũ
giữa hai lượt deploy, và Gateway mới cũng lùi được về tên cũ khi gặp
Engine cũ — `kiem/gan-ma.js` mục E chạy THẬT ca ấy, không dò chữ.

---

**Hai lượt merge, đúng bẫy số 4:** PR #102 đưa Engine
(`engine/src/bao-hanh.mjs` + 4 hàm RPC) lên TRƯỚC; lượt sau mới nối
Gateway (6 đường `/api/`) + trang tĩnh (`public/bao-hanh.js`).

⚠️ **Điều kiện deploy (đã xong 19/09/2026):** bucket R2 `reportv2` phải
tồn tại trước lượt deploy đầu của Gateway — `wrangler deploy` từ chối một
binding trỏ tới bucket không có thật. Đổi tên bucket sau này thì phải sửa
`bucket_name` trong `wrangler.toml` cùng lượt.

**Khoá bền của trạng thái kích hoạt** là KHOÁ DÒNG của `CLAUDE.md` (số
chứng từ + tên hàng chuẩn hoá + lần xuất hiện), ghi ở
`bc/quyetdinh/kich-hoat/<kỳ>/<khoá>`. Nhập lại sổ một tháng thì tick ở
nguyên chỗ cũ.

---

- **P2 — dữ liệu gốc + biểu đồ.** 20 tháng (01/2025–08/2026) đã nằm trên
  Firebase, Dashboard sức khoẻ kinh doanh (2 biểu đồ, vòng cơ cấu Line,
  lưới xu hướng) đọc đúng dữ liệu đó. Chủ dự án đã nghiệm thu.
- **P3 — tải sổ qua UI.** Nối dài chuỗi P2 bằng đường tải file thật
  (không script), đối chiếu khớp Excel hai lượt (08/2026 và cả năm
  2025), không đứt ở mốc legacy → sống.
- **P4 — phân tích giá vốn.** Khớp mã sản phẩm với bảng giá Tracking,
  giá vốn theo ĐÚNG ngày bán, sửa tay + audit trail, xử BTL (bán trả
  lại), nơi nhập ưu tiên Tồn Kho, phụ phí cố định (vận chuyển/lắp
  đặt/Chênh VAT), và một lượt rà soát bắt được bốn lỗi hiển thị trước khi
  đóng phase. **Bàn giao đầy đủ: `docs/handoff/2026-09-12-P4-dong.md`**
  — session P5 đọc file đó trước khi gõ dòng code đầu tiên.
- **P5 — doanh số quy đổi + KPI theo line.** Công thức chốt và chạy
  thật (PR #68–#73: Engine, Gateway + màn hình, nút nạp bộ số không cần
  khoá dưới máy, và một lượt repair sửa cache + hiện mã ngắn sau khi chủ
  dự án mở thật). Chủ dự án **xác nhận đã nghiệm thu** (đối chiếu tay
  khớp kỳ 09/2026), 12/09/2026. **Bàn giao đầy đủ:
  `docs/handoff/2026-09-12-P5-dong.md`** — session P6 đọc file đó trước
  khi gõ dòng code đầu tiên, đặc biệt mục 6 (câu hỏi P6 cần hỏi trước).

**BỐ CỤC MÀN HÌNH HIỆN TẠI (đúng tới 12/09/2026, sau lượt đóng P5) —
đọc trước khi sửa `public/index.html` hay `don-hang.js`:**

```
Báo cáo bán hàng                    [Nhập sổ] [Đăng xuất]
[Báo cáo doanh số] [Biểu đồ]                        ← tab CHÍNH   (P3)
│
├─ #manBaoCao                                                     (P3)
│    [2025][2026]      [T1][T2]…[T12]               ← CÙNG một hàng
│    [Tổng hợp][Tín Phát][Tổng kho]…[Ẩn/hiện line 0đ]
│    ┌ dải setup: KPI · Hệ số quy đổi · (Hệ số gia dụng) · Đạt %   (P5)
│    └ chỉ ở tab LINE, không ở [Tổng hợp]; ô khoá nếu vai ≠ quantri
│    bảng đơn hàng 19 cột của line đang chọn — khung TỰ CUỘN dọc bên
│    trong (`.bocBang`, chiều cao tính bằng JS), đầu cột ghim khi cuộn
│    (tab Nội thành: thêm ô tick gia dụng TRONG ô Mã sản phẩm)     (P5)
│
└─ #manBieuDo (hidden sẵn)                                        (P2b)
     ┌─ #o-dashboard ────────────────────────┐
     │ [Ngày] [Tháng] [Quý]                  │      ← tab đơn vị  (P2b)
     │ biểu đồ                               │
     │ [T1][T2]…[T12]  /  [2026][2025]  /  — │
     └───────────────────────────────────────┘
```

**19 cột của bảng đơn hàng, đúng thứ tự hiện tại** (chốt lại lần cuối ở
lượt đóng P4 — `kiem/bo-cuc-man-chu.js` canh cả thứ tự lẫn bề rộng):

```
Ngày · Số BH · Nơi nhập · Mã sản phẩm · SL · Giá nhập · Giá bán ·
Tổng bán · Lợi nhuận · Doanh số quy đổi ·
Tên khách hàng · Số điện thoại · Địa chỉ · Ghi chú ·
Hãng · Ngành hàng · IMEI · [Sửa] · [Xoá]
```

"Ghi chú" đứng NGAY SAU "Địa chỉ" (không còn chen giữa khối tiền như bản
trước 12/09/2026) — nó là chữ đọc kèm thông tin khách, không phải một
cột tiền. **P5 KHÔNG nới thành 20 cột**: ô tick gia dụng nằm TRONG ô Mã
sản phẩm, vì một cột chỉ có mặt ở một tab sẽ buộc `COT`/`RONG_COT` đổi
theo tab đang xem — tức bề rộng cố định hết cố định, đúng thứ đã phải
sửa ở P4. **KHÔNG còn đoạn chú giải màu dưới bảng** — ý nghĩa từng màu và
từng nút nay nằm ở `title` của đúng ô mang màu ấy.

Ba luật của hàng tab, canh bằng `kiem/bo-cuc-man-chu.js`:

- Đủ 12 nút tháng; tháng chưa có dữ liệu thì `disabled`.
- Line bị giấu khi **không đơn nào VÀ không dòng nào** — cố ý KHÔNG lấy
  `doanh_so === 0`.
- Thứ tự line lấy theo `thu_tu` của bảng line trên Firebase (DỮ LIỆU).

**LƯỢT 15/09/2026 — hai cột mới ở [Tổng hợp], băng ngày xếp thẳng cột:**

- **Tỉ suất LN** (ngay sau Quy đổi) = lợi nhuận ÷ **doanh số thuần** của
  chính line. Cùng đại lượng file Summary tay đang chia (`G4/E4`). Âm là
  thật (tháng lỗ), không kẹp về 0; `null` khi chưa bán gì — khác hẳn 0%
  ("bán mà không lãi đồng nào").
- **So với năm trước** (ngay sau Vs. Tháng trước) = doanh số thuần so
  **CÙNG THÁNG** năm trước. `namTruoc()` chỉ lùi NĂM, không đụng tháng —
  2026-01 → 2025-01, khác hẳn `kyTruoc()`. Đây là cột duy nhất nhìn qua
  được mùa vụ: tháng 2 luôn thấp hơn tháng 1 vì Tết.
- **Vế "tính tới hôm nay" (MTD)** — cùng ngày. Mỗi ô so sánh mang **HAI**
  con số ngăn bằng `/`: so cả tháng, rồi so cùng số ngày. Chủ dự án nêu
  đúng vấn đề: nửa đầu tháng, so 15 ngày với trọn 30 ngày thì cột luôn âm
  vì lịch chứ không vì bán kém.
  - Mốc cắt là **NGÀY HÔM NAY** (anh chọn giữa hai phương án). Hệ quả phải
    nhớ: hôm nào chưa kịp tải sổ thì mấy ngày thiếu tính là 0 đồng, và vế
    MTD tụt vì thiếu dữ liệu chứ không phải vì bán kém.
  - Chỉ áp khi kỳ đang xem **chứa** hôm nay (`tom_tat_kpi.moc_mtd`). Tháng
    đã đóng sổ thì "tới hôm nay" là trọn tháng — in hai số bằng nhau chỉ tổ
    làm người đọc đi tìm chỗ khác biệt.
  - Làm được mà không nạp lại sổ là nhờ `bc/ky` giữ hạt **(nhân viên,
    NGÀY)** từ P2 — lần đầu hạt ngày ấy trả công. RPC mới
    `gopLineTheoNgay`, và Gateway có **đường lùi** về `gopTheoLine` khi
    Engine bản cũ chưa có nó (bẫy số 4): mất vế MTD ít phút, không nổ 503.
  - ⚠️ **Cắt theo NGÀY TRONG THÁNG, không so cả chuỗi `YYYY-MM-DD`** — hai
    vế nằm ở hai THÁNG khác nhau. So cả chuỗi thì `2026-08-20 < 2026-09-15`
    nên ngày 20/08 lọt vào phép cộng "tới ngày 15", và vế MTD ra đúng bằng
    vế cả tháng. Lỗi này đã viết ra rồi bị bài kiểm bắt; `kiem/tong-hop.js`
    G2b ghim nó.
**LƯỢT 17/09/2026 — bốn góp ý sau khi mở thật:**

- **Vạch "hôm nay" trên biểu đồ.** Sổ có thể mang dòng ghi ngày ở TƯƠNG
  LAI, và trên biểu đồ chúng trông y hệt một ngày đã bán thật. Vạch đứng
  đỏ nét đứt ở cả biểu đồ lớn lẫn cụm ô nhỏ, **chỉ ở tab [Ngày]** và chỉ
  khi đang xem đúng tháng hiện tại. Ô nhỏ không in nhãn chữ (mười ô cạnh
  nhau thì mười nhãn đọc ra như nhiễu), và **bỏ vẽ khi hôm nay vượt quá
  mốc cuối của trục** — trục ô nhỏ dừng ở ngày cuối CÓ SỐ, nên không chặn
  là vạch rơi ra ngoài khung.
- **"So với năm trước" → "Vs. Năm trước".** Hai vế tách thành **hai ô
  THẬT** (tiêu đề `colSpan = 2`, hai cột con không tên) thay vì hai
  `<span>` ngăn bằng `/` — hai span thì độ dài số khác nhau đẩy nhau lệch
  lề. Bảng: 18 ô tiêu đề phủ **20 cột**. Bỏ mũi tên ▲▼, giữ dấu `+`/`−`.
  - ⚠️ **Màu xanh/đỏ từng hỏng hẳn** giữa hai lượt: khi tách ô thành hai
    vế (15/09) màu chuyển sang `<span>` trong khi CSS khai
    `.bangTongHop td.vsTang` — class gắn đúng, không luật nào khớp, cả hai
    cột đen sì. Bài kiểm DOM không bắt được vì nó chỉ soi tên class. Nay
    màu về lại `<td>` và bài kiểm canh đúng chỗ ấy.
- **Tỉ suất LN tô đỏ khi dưới hệ số quy đổi của line.** Cờ
  `ty_suat_duoi_he_so` do Engine đặt (`null` — không phải `false` — khi
  thiếu một vế). Hàng TỔNG không mang cờ: mười line mười hệ số.
- **Cột Đạt thêm mức thứ tư, xanh NHẠT**: chưa đạt 100% nhưng theo kịp
  thời gian đã trôi của tháng (`tien_do_pt`, ngày dương lịch, hôm nay
  tính vào). Ba mức 100/110/120% giữ nguyên. `null` ở tháng đã đóng sổ —
  ở đó "kịp tiến độ" chính là "đạt 100%".

- Cả hai đi qua `apDungKpi`, tham số `doanhSoLineNamTruoc` đặt ở **ĐUÔI**
  chữ ký sau `bangCong` (bẫy số 4 — chèn vào giữa là `bangCong` nhận nhầm
  bảng doanh số và lương cả công ty sai trong im lặng).
- **Băng ngày ở tab line** nay là **bảy ô thật** xếp đúng cột của bảng chi
  tiết (ngày → Ngày, số đơn → Số BH, doanh số → Tổng bán, LN → Lợi nhuận,
  QĐ → Quy đổi), bỏ nhãn "LN"/"QĐ". Cột Ngày nới **58 → 104px** cho đủ mũi
  tên + nhãn ngày đủ năm; tổng bề rộng bảng 1822 → **1868**.

**LƯỢT 18/09/2026 — cột Nơi nhập "về NCC dù kho có hàng": chẩn đoán và vá**

Chủ dự án hỏi thẳng: luật là "kho có hàng thì Nơi nhập ghi Kho, giá nhập
vẫn lấy Min" — sao nhiều model vẫn ghi tên NCC? Kết luận sau khi soi cả
hai repo:

- **Luật bên V2 ĐÚNG.** `chonNoiNhap()` ghi Kho khi `inventory_unit_cost
  > 0` hoặc tồn kho đang giữ Min, không phụ thuộc ai giữ giá rẻ nhất.
- **Dữ liệu vào là thứ thiếu.** Tracking chỉ ghi `tk` (giá tồn theo ngày)
  từ bản luật `min-2`, deploy **12/09/2026 14:33**. Bản ghi `min_ngay`
  chụp TRƯỚC giờ đó không có khoá này; hợp đồng trả `null`, V2 hiểu là
  "kho không có hàng" và xếp về NCC. Ngày bán bị ảnh hưởng: **01–11/09**
  (giá vốn chỉ có từ `MOC_KHOP_MA`). **Từ 12/09 trở đi đúng, không cần
  vá** — tăng `rv` làm vân tay mọi mã lệch một lượt nên lượt cron đầu ghi
  lại cả bảng. Tiền KHÔNG sai đồng nào; chỉ cột Nơi nhập và "Tỉ lệ tồn
  kho" thấp hơn thật.
- `dungLaiMinNgay()` bên Tracking **không vá được** — nó bỏ qua mọi ngày
  đã có bản ngày, đúng như nó phải thế.

Chủ dự án chốt **B kèm D**, duyệt việc viết code bên Tracking, khoảng vá
từ **01/09/2026**:

- **B — vá quá khứ bên Tracking** (PR Tracking #48): `vaTonKhoMinNgay()`
  + `POST /api/min-ngay/va-tk` (quản trị, ≤14 ngày một lượt, bắt buộc lý
  do). Dựng lại bảng tại ngày, so vân tay với `fp` đã lưu, **khớp mới hỏi
  engine** và chỉ ghi `tk` + `tkb` (dấu vá); không đụng `g`/`fp`/`rv`/`ev`,
  không đụng bản `min-2`; lệch vân tay thì bỏ qua và đếm
  (`bo.vanTayLech`) — không đoán. Hợp đồng `daily-min-v1` thêm
  **`inventory_known`** (`false` cho bản `min-1` chưa vá).
- **D — V2 nói "chưa biết" thay vì im lặng** (lượt này): Engine đặt cờ
  `kho_chua_ro` khi `inventory_known === false` và dòng đang mang tên NCC;
  màn hình gạch chấm nâu dưới nơi nhập + `title` giải thích. Sửa tay tắt
  cờ (người đã quyết). Thiếu trường (Tracking bản cũ) → cờ `false`, không
  nổ — bẫy số 4: Tracking deploy TRƯỚC V2.
- **Không cần tải lại sổ**: Nơi nhập tính lúc ĐỌC từ bản ghi giá, sổ chỉ
  giữ dòng bán. Sau khi gọi va-tk, mở lại V2 là thấy; sửa tay vẫn thắng.

Việc còn lại là của người: gọi `va-tk` cho `01/09 → 11/09` sau khi
Tracking deploy xong, rồi mở tab line kỳ 09/2026 kiểm cột Nơi nhập.

Tab đầu **[Tổng hợp]** nay có **18 cột** (P6 lượt 1, 12/09/2026; nới
15/09/2026), sắp
theo **doanh số thuần giảm dần**, cộng hàng TỔNG do Engine cộng:

```
Line · Số đơn · Số sản phẩm · Doanh số thuần · Lợi nhuận ·
Quy đổi (tô nền) · Tỉ suất LN · Tỉ lệ tồn kho · KPI · Đạt ·
Vs. Tháng trước · Vs. Năm trước ·
Thưởng · Ngày công · Lương cứng · Phụ cấp · Tổng lương · Ghi chú
```

Lượt 2 (cùng ngày) thêm cột thứ **16 — Ghi chú**, và năm cột lương đã có
công thức thật. Cột **Hệ số đã bỏ** khỏi bảng này theo chốt 12/09/2026 —
vẫn xem và sửa được trên dải setup của từng tab line, nên không mất
đường vào.

Một lỗi im lặng được sửa nhân lượt dựng lại này: bảng cũ lấy Doanh số /
Số đơn từ `tom_tat_line`, thứ cộng thẳng `bc/dong` THÔ — một dòng đã xoá
tay vẫn nằm trong đó, nên cột Doanh số ở [Tổng hợp] kể nhiều tiền hơn
chính tab của line ấy, và không có cách nào nhìn ra. Giờ **mọi** con số
của bảng đọc từ `tom_tat_kpi.line` (đã áp BTL và sửa tay).

**P5 ĐÃ ĐÓNG (12/09/2026).** Chủ dự án xác nhận đã nghiệm thu (đối chiếu
tay khớp kỳ 09/2026), sau một lượt repair sửa hai lỗi bắt được khi mở
thật (PR #73 — tổng quy đổi cũ do cache; ô Mã sản phẩm hiện mã ngắn thay
câu tên kế toán). Bộ số KPI/hệ số được chủ dự án nhập tay trực tiếp (nút
"Nạp bộ số mặc định" ra đời sau đó, ở PR #72, cho lượt nạp kế tiếp nếu
cần dựng lại từ đầu). Chi tiết đầy đủ: **bàn giao
`docs/handoff/2026-09-12-P5-dong.md`**.

Ghi lại một chốt vẫn còn hiệu lực cho P6: ba đường ghi (`/api/dat-kpi`,
`/api/gia-dung`, `/api/nap-kpi`) chỉ cho vai **`quantri`** — đặt KPI là
đổi mọi báo cáo của mọi tháng. Không đụng tới chốt này khi làm P6.

**ĐANG LÀM: P6 — dựng lại tab [Tổng hợp] + tab Biểu đồ.** Sáu câu hỏi ở
`docs/handoff/2026-09-12-P5-dong.md` mục 6 **đã được chủ dự án trả lời
12/09/2026** — câu trả lời nguyên văn rút gọn nằm ở mục "P6" bên dưới,
đọc chúng trước khi sửa tiếp.

- **Lượt 1 XONG** — tab [Tổng hợp] 15 cột, sắp theo doanh số thuần giảm
  dần, hai cột mới có số thật (Tỉ lệ tồn kho, Vs. Tháng trước).
- **Lượt 2 XONG** — thưởng, ngày công, lương cứng, phụ cấp, tổng lương,
  cộng cột Ghi chú (16 cột) và highlight ba mức khi vượt KPI. Xem
  "Công thức lương" bên dưới.
- **Lượt 3 XONG** — bỏ hẳn tab [Biểu đồ] và tab chính, dời biểu đồ xuống
  ngay dưới bảng [Tổng hợp], gộp Doanh số + Số đơn vào một khung hai tab,
  bố cục hai cột với "Xu hướng theo Line" bên phải, bỏ vòng "Cơ cấu theo
  Line". Xem "Biểu đồ" bên dưới.

**ĐẨY SANG GOOGLE SHEET — XONG (13/09/2026).** Chủ dự án gửi file "Báo cáo
Kinh doanh 2026" đang dùng tay và chốt: mỗi tháng tạo một Sheet mới cho từng
nhân viên, dán link vào tab line, rồi app tự ghi sang mỗi ngày.

Bố cục 19 cột anh chốt bằng ảnh hàng tiêu đề — ghi từ **dòng 3** xuống, hai
khối rời `A:J` và `O:S`:

```
A Ngày · B Số BH · C Nơi nhập · D Mã Sản phẩm · E Số lượng ·
F Giá nhập TT · G Giá bán · H Tổng bán · I Lợi nhuận · J Quy đổi ·
K L M N  ← KHÔNG ĐỤNG TỚI (cột tay của chủ dự án) ·
O Tên khách hàng · P Số điện thoại · Q Địa chỉ · R Hãng · S IMEI
```

Bốn chốt đi kèm, đừng đổi mà không hỏi lại:

- **Dòng 1 và dòng 2 bất khả xâm phạm.** `Summary` của anh trỏ thẳng vào ô
  dòng 1 của từng tab (`'01.2026 Ly'!$B$1`), dòng 2 là hàng tiêu đề anh gõ.
- **Tiền đẩy bằng NGHÌN ĐỒNG** (12.550.000 đ → `12550`) — khớp file cũ và
  khớp đúng thứ màn hình đang hiện.
- **Ngày · Số BH · Tên khách · SĐT · Địa chỉ chỉ nằm ở DÒNG ĐẦU của đơn.**
  Nhờ vậy đếm cột B ra đúng SỐ ĐƠN; lặp ở mọi dòng thì ra số DÒNG.
- **Link phải có `#gid`** — thiếu thì từ chối ngay lúc lưu. Đoán "chắc là
  tab đầu" một lần là xoá trắng số liệu của một nhân viên khác.

**Giao diện, chốt 13/09/2026 (lượt 2, chủ dự án gửi ảnh mẫu):** hai ngày
cách nhau **một dòng trống**, và mỗi ngày là **một mảng xám** (`#d9d9d9`,
đúng "Light gray 3" của Sheets) phủ `A–M` và `O–S` — **cột N chừa trắng**.
Mỗi lượt đẩy quét sạch nền cũ từ dòng 3 xuống hết lưới rồi tô lại, nên
tháng ít ngày hơn tháng trước không để mảng xám thừa nằm lại dưới đáy.
Dải tô do Engine tính (`bang_ngay`) — Gateway không đếm lại, vì hai bản đếm
lệch một hàng là mảng xám trượt khỏi dữ liệu.

~~Chạy tự động **17h30 giờ VN mỗi ngày**~~ — thay 28/11/2026: chạy ngay
sau lượt nhập sổ tự động 18h00 (xem LƯỢT 28/11/2026 ở đầu file), vẫn đẩy
kỳ hiện tại VÀ kỳ liền trước, cộng nút "Đẩy sang Sheet" trên dải setup.
Chỉ vai `quantri`. Nguồn giá hoặc KPI hỏng thì **KHÔNG đẩy** — đè bộ số đúng
bằng một bộ thiếu giá vốn thì trên Sheet không có gì nói là thiếu.

Files: `engine/src/day-sheet.mjs` (dựng ô — LUẬT SỐ 1), `src/sheet.js` (nói
chuyện với Google), `kiem/day-sheet.js` (64 bài).

**Không phải bật lại Google Sheets API**: repo Marketing đã bật nó từ
21/08/2026 trên cùng project `tinphattracking`, và API bật theo PROJECT chứ
không theo Worker hay service account. Việc tay còn lại đúng một — **chia sẻ
file Sheet cho `FB_SA_EMAIL` quyền Editor**. Mẹo: share một THƯ MỤC Drive
một lần rồi mỗi tháng tạo file bên trong, quyền thừa hưởng theo.
**P7 CHẠY SONG SONG (12/09/2026).** Chủ dự án thu hẹp P7 còn ĐÚNG hai
việc: giữ tên miền `reports.tinphatcrm.com` cho V2, và màn đăng nhập chỉ
cần Firebase (bỏ Cloudflare Access). Mọi việc khác của P7 cũ — di trú dữ
liệu còn lại, đối chiếu chéo, xoay khoá, tắt Render/PostgreSQL/R2 — **BỎ**
theo chỉ thị. Lượt 1 (mã + cấu hình) đã xong và chỉ chạm `wrangler.toml`,
`src/index.js`, `kiem/dinh-tuyen.js` — **không chạm file nào của P6/P6b**.
Lượt 2 là năm bước chủ dự án bấm trên Firebase + Cloudflare, theo đúng thứ
tự ở mục "P7" bên dưới; bước 1 (thêm `reports.tinphatcrm.com` vào
Authorized domains của Firebase) làm TRƯỚC, thiếu nó là app không còn
đường đăng nhập nào.

- **Lượt 5 XONG (12/09/2026)** — một loạt góp ý UI của chủ dự án sau khi mở
  thật: bỏ hai băng cảnh báo dưới bảng (chúng đọc `tom_tat_gia` tính TRƯỚC
  lượt áp sửa tay nên đếm sai vĩnh viễn) và thay bằng BÔI ĐỎ TÊN CỘT; ba nút
  lọc trên đầu cột (chưa phân loại · chưa có giá nhập · lỗ); cảnh báo và bộ
  lọc chỉ cho vai `quantri`; mã sản phẩm hiện đúng CÁCH VIẾT của Tracking;
  ngày còn DD/MM; bỏ chú giải "nghìn đ"; và **BONUS LỢI NHUẬN THEO ĐƠN** —
  nhánh mới `bc/quyetdinh/bonus`, khoá theo số chứng từ, lý do bắt buộc ở cả
  ba lớp, cộng vào lợi nhuận rồi vào doanh số quy đổi theo hệ số THƯỜNG của
  line (không phải hệ số gia dụng — bonus là tiền của cả đơn, không thuộc
  mặt hàng nào). Xem `engine/src/bonus.mjs` và `kiem/bonus.js`.

- **Còn lại của P6:** một câu hỏi chưa chốt — hàng nút tháng của màn báo
  cáo chỉ liệt kê kỳ CÓ DÒNG HÀNG (`bc/dong`, từ 08/2026), trong khi
  biểu đồ đọc `bc/ky` (đủ 20 tháng từ 01/2025). Nên hiện tại **biểu đồ
  chỉ xem được các tháng có dòng hàng** — lịch sử 2025 không có nút để
  bấm tới. Xem "Câu hỏi còn mở" bên dưới.


### P2 — đã làm được gì (11/09/2026, cập nhật lần hai cùng ngày: đã có sổ 2025)

Đường trích ĐÃ CHẠY THẬT trên CẢ HAI sổ (2025 và 2026) và đã đối chiếu
chéo với một nguồn độc lập. Ba file:

| File | Việc |
|---|---|
| `engine/src/gop-ban-hang.mjs` | **hàm dùng chung** — mọi luật nghiệp vụ. P3 gọi lại ĐÚNG hàm này cho upload sống |
| `bin/doc-xlsx.mjs` | đọc .xlsx bằng Node thuần, 0 dependency (chỉ P2 cần — P3 đọc file ở trình duyệt) |
| `bin/nap-so-legacy.mjs` | script chạy tay: đọc sổ → gọi hàm chung → PUT `bc/ky/<kỳ>` |

**Bước 0 đã xác minh, không đoán — cho CẢ HAI sổ.** Sổ 2025 (25.089
hàng, `"Năm 2025"` ở hàng 2, ngày từ 01/01/2025 tới 31/12/2025) và sổ 2026
(15.041 hàng) ĐỀU đúng dạng chi tiết từng dòng: tiêu đề hàng 4, tiêu đề
phụ hàng 5, dữ liệu từ hàng 6, **cột `employee` ở vị trí 12** — khớp từng
vị trí với `app/modules/importing/raw_reader.py` của Reports V1. Nên
KHÔNG phải đi đường `PROVENANCE.md`. `kiemBoCuc()` canh đúng sáu ô tiêu
đề đó mỗi lần trích — sai bố cục thì NÉM LỖI, không trả bảng rỗng.

**Đối chiếu TOÀN BỘ 01/2025–08/2026 (20 tháng) — ba phép, cả ba khớp 0 lệch:**

| kỳ | doanh số (đ) | số đơn | nhân viên | ngày có số |
|---|---|---|---|---|
| 2025-01 | 25.805.173.727 | 1.928 | 8 | 26 |
| 2025-02 | 18.032.370.000 | 1.505 | 10 | 24 |
| 2025-03 | 13.140.995.600 | 1.216 | 9 | 31 |
| 2025-04 | 14.091.071.471 | 1.174 | 9 | 28 |
| 2025-05 | 17.231.685.529 | 1.447 | 9 | 30 |
| 2025-06 | 16.775.225.001 | 1.490 | 9 | 30 |
| 2025-07 | 19.273.841.000 | 1.709 | 11 | 31 |
| 2025-08 | 24.550.670.000 | 1.869 | 11 | 31 |
| 2025-09 | 15.769.679.000 | 1.286 | 11 | 28 |
| 2025-10 | 20.316.570.000 | 1.651 | 9 | 31 |
| 2025-11 | 23.606.103.000 | 1.871 | 12 | 30 |
| 2025-12 | 23.266.581.000 | 1.668 | 10 | 31 |
| 2026-01 | 25.474.986.000 | 1.864 | 11 | 31 |
| 2026-02 | 23.791.701.000 | 1.881 | 11 | 19 |
| 2026-03 | 15.580.262.240 | 1.351 | 10 | 31 |
| 2026-04 | 13.475.938.000 | 1.210 | 9 | 28 |
| 2026-05 | 14.664.828.000 | 1.182 | 9 | 30 |
| 2026-06 | 14.467.946.000 | 1.226 | 11 | 30 |
| 2026-07 | 14.523.075.000 | 1.205 | 10 | 31 |
| 2026-08 | 15.818.470.000 | 1.150 | 8 | 28 |
| **TỔNG** | **369.657.171.568** | **29.883** | | |

1. **Đối chiếu NỘI BỘ — đúng điều kiện ra khỏi phần (a).** Mỗi tháng được
   cộng bằng HAI đường độc lập: cộng `doanh_so` của mọi ô (nhân viên,
   ngày), và cộng thẳng tiền từng dòng của tháng đó. **20/20 tháng lệch
   0 đ và lệch 0 đơn** — không rơi dòng, không đếm trùng chứng từ. Phép
   này nằm trong `gopSoBanHang()` và **chặn lượt `--ghi`**: lệch thì
   script thoát, không ghi gì.
2. **Doanh số** — mỗi sổ tự khớp đúng dòng `Tổng cộng` mà chính nó in ra:
   231.933.845.328 đ (2025) và 137.844.307.240 đ (2026). Dòng đó bị bỏ
   khỏi phép cộng (không có số chứng từ), nên đây là đối chiếu thật.
3. **Số đơn** — 29.883 đơn, và **cả 579 ngày khớp từng ngày** (01/01/2025
   → 31/08/2026, không nghỉ ngày nào) với
   `data/chart_gapfill/daily_orders.jsonl` của Reports V1, một nguồn dựng
   độc lập từ cùng hai file sổ. V1 đã dự đoán trước 2025 sẽ ra đúng
   18.814 đơn (01/2025: 1.928 … 12/2025: 1.668) — và ra đúng như vậy.

**Sửa một lỗi thật, phát hiện nhờ dữ liệu 2025** (tên nhân viên
` Miền Bắc 0865.909.033` — có dấu chấm): `tom_tat.nhan_vien` từng khoá
theo bản đã qua `khoaNhanVien()` (khoá Firebase, dấu chấm bị thay bằng
`~`), nên báo cáo hiện ra `"0865~909~033"` — sai đúng cái mục đích của
báo cáo là "liệt kê tên NHƯ SỔ GHI" để so với file kế toán. Đã sửa: báo
cáo khoá theo tên thô (`chuanHoaChu`, chưa qua thay ký tự), cây `bc/ky`
vẫn dùng khoá đã thay `~` như cũ (bắt buộc, để ghi được vào Firebase).
Có bài kiểm canh riêng test 18.

**`LUAT_DOANH_SO` đã CHỐT (11/09/2026): `tru-chiet-khau`.** Chủ dự án nói
rõ "doanh số sẽ phải trừ đi chiết khấu". Reports V1 cũng trừ chiết khấu
(`DEC-114`) — hai lần xác nhận độc lập của cùng một người.

- `cot-doanh-so-ban` — cột `Doanh số bán` nguyên văn → 369.778.152.568 đ.
  Bằng đúng dòng `Tổng cộng` của mỗi sổ. **Không dùng nữa.**
- `tru-chiet-khau` (**đang bật**) — `Doanh số bán − Chiết khấu` →
  **369.657.171.568 đ**. Lệch 120.981.000 đ, đúng bằng tổng chiết khấu.

**Hệ quả phải nhớ:** con số trên màn hình KHÔNG còn bằng dòng `Tổng cộng`
của sổ. Mở sổ so bằng mắt sẽ thấy lệch đúng phần chiết khấu — đó là ĐÚNG.

**Gốc là cột `Doanh số bán`, KHÔNG phải `SL × ĐG` như V1.** Trên sổ thật
hai cách gần trùng khít: 15.035/15.035 dòng sổ 2026 và 25.081/25.083 dòng
sổ 2025 cho cùng một số. Đúng hai dòng lệch (hàng 1130–1131 sổ 2025, chứng
từ BH43139 ngày 14/01/2025): đơn giá có phần lẻ (4.090.909,09 và
1.681.818,18 — số tính ngược từ giá gồm VAT), MISA làm tròn cột `Doanh số
bán` về đồng chẵn còn phép nhân giữ phần lẻ. Tổng chênh cả 20 tháng:
**0,27 đ**. Lấy cột của sổ làm gốc vì đó là con số chính sổ khẳng định, và
vì VND không có đơn vị nhỏ hơn đồng — báo cáo không nên đẻ ra "…568,27 đ".

Đổi luật = sửa MỘT hằng số trong `gop-ban-hang.mjs` rồi CHẠY LẠI script
nạp (`bc/ky` lưu số đã tính, đổi hằng số mà không nạp lại thì Firebase vẫn
giữ số cũ). Cả hai luật đều có bài kiểm canh.

**25 dòng không có tên nhân viên** trên cả hai sổ (65.300.000 đ, 4 dòng ở
2025 + 21 dòng ở 2026, hầu hết 07–08/2026): KHÔNG bị bỏ, KHÔNG gán bừa
cho ai — dồn vào khoá `_chua_xac_dinh` để tổng tháng vẫn khớp sổ, và
script in ra danh sách số chứng từ. Đây đúng là việc P5 sẽ sửa tay.

**16 tên nhân viên trên cả hai sổ** (so với 14 tên chỉ thấy ở riêng sổ
2026). Script CHỈ LIỆT KÊ, không tự ghép — đúng yêu cầu "dùng danh sách CÓ
SẴN trong file kế toán, đừng tự đoán ghép vào ai".

**Câu hỏi tên trùng đã ĐÓNG (chủ dự án chốt 11/09/2026) — đừng hỏi lại:**

- `Thảo Linh` và `Tống Khánh Linh 0865111033` là **HAI NGƯỜI KHÁC NHAU**.
- `Tống Khánh Linh 0865111033` **hiểu là kênh Fanpage** — đúng như bảng
  line đang khai.

Nên không còn tên nào cần ghép. Bảng line đã phủ đủ 16/16 tên, `chua_xep`
rỗng.

Một quan sát vẫn đáng nhớ: `Miền Bắc 0865.909.033` (3,3 tỷ trong đúng
01–02/2025 rồi biến mất) nhiều khả năng là tên một KÊNH chứ không phải một
cá nhân — và nó đã có line riêng nên cách hiểu đó không ảnh hưởng số liệu.

### LINE — tầng phân tích cố định, chốt 11/09/2026

Chủ dự án chốt: **doanh số phân tích theo LINE, không theo tên nhân viên.**
Line cố định xuyên suốt 2025 → 2026 → về sau; tên nhân viên trong mỗi line
thì thêm/bớt/đổi được.

Lý do nghiệp vụ, đã thấy thật trên sổ: `Lê Văn Quân 0865111033` bán từ
03/2025 tới 08/2025 rồi nghỉ, `Tống Khánh Linh 0865111033` xuất hiện
02/2026 với CÙNG hotline. Vẽ theo tên nhân viên thì một kênh bán liên tục
hiện ra thành hai cột rời, đứt đúng chỗ đổi người.

**Mười line và người phụ trách:**

| # | Line | Nguồn (tên như sổ ghi) |
|---|---|---|
| 1 | Nội thành | Đức Hiệp, Mr Quý, Mr Vinh, Lê Văn Quân *(đã nghỉ)* |
| 2 | Tín Phát | Tín Phát 0869931931 |
| 3 | Miền Bắc | Miền Bắc 0865.909.033 |
| 4 | Tổng kho | Vũ Hạnh Ly 0868345633 |
| 5 | Quyết chiến | Phước Thắng 0865909022 |
| 6 | Đông Á | Lê Mạnh Hoàng 0865111533 |
| 7 | Tân Á | Đức Kiên - Tân Á 0867666533 |
| 8 | Fanpage | Tống Khánh Linh *(đã nghỉ)*, Fanpage 0327339229 *(người mới, từ 09/2026)* |
| 9 | Shopee | Shopee 0865111033 *(chưa có dòng nào tới 08/2026)* |
| 10 | Khác | Thảo Linh, Lê Quang Trường, Nguyễn Thị Minh Bảo, Đinh Thùy Dương, `_chua_xac_dinh` — **chốt để lại đây**, cộng mọi tên mới chưa ai xếp |

**Nội thành vẫn tách được 4 nguồn** — yêu cầu tường minh của chủ dự án.
`gopTheoLine()` luôn trả `nguon` (tách theo từng tên, theo từng tháng) bên
cạnh tổng của line, nên "kênh này do 4 người phụ trách" đọc được cả ở mức
line lẫn mức người.

**Bằng chứng quyết định rằng gộp theo TÊN là đúng, không theo hotline:**
số `0865111033` đã đi qua BA tên ở BA line khác nhau —
`Lê Văn Quân 0865111033` (Nội thành) → `Tống Khánh Linh 0865111033`
(Fanpage) → `Shopee 0865111033` (Shopee, từ 09/2026). Gộp theo hotline là
trộn doanh số của ba kênh vào một con số vô nghĩa. Có bài kiểm ghim đúng
việc này, để không ai "tối ưu" lại thành gộp theo số điện thoại.

**Bảng ánh xạ là DỮ LIỆU trên Firebase, không phải code** —
`bc/quyetdinh/line`. Nó đổi theo NHÂN SỰ, không theo phiên bản phần mềm;
chôn vào code thì mỗi lần có người vào/nghỉ phải sửa repo và chờ deploy.
Chọn `bc/quyetdinh/…` chứ không mở nhánh `bc/line` mới vì (a) đúng nghĩa
"quyết định của người", và (b) nhánh đó đã có rules live — mở nhánh mới
phải sửa rules rồi publish tay trên Console, thêm một bước có thể quên.
Hạt giống nạp lần đầu: `BANG_LINE_HAT_GIONG` trong `engine/src/line.mjs`,
ghi bằng `bin/nap-line.mjs --ghi --doc-lai`.

**Gộp line xảy ra LÚC ĐỌC, không lúc ghi.** `bc/ky/<kỳ>/<nhân viên>/<ngày>`
giữ nguyên hạt (nhân viên, ngày) — sự thật thô của sổ. Line là một CÁCH
NHÌN lên nó. Nếu ghi sẵn tổng theo line vào `bc/ky` thì mỗi lần đổi ý về
một cái tên là phải nạp lại 20 tháng sổ; gộp lúc đọc thì sửa bảng là số
đổi ngay ở lượt đọc kế tiếp. Đúng cơ chế CLAUDE.md mục "Nhập sổ" đã chốt.

**Hai việc này ĐỘC LẬP nhau:** lượt nạp sổ chỉ PUT `bc/ky/<kỳ>`, lượt nạp
bảng line chỉ PUT `bc/quyetdinh/line`. Không lượt nào đè lượt nào, thứ tự
chạy không quan trọng — nên bảng line KHÔNG chặn lượt ghi `bc/ky`.

**Doanh số theo line, toàn bộ 01/2025–08/2026** (cộng mọi line == tổng
công ty, đã canh bằng bất biến trong `gopTheoLine`):

| Line | doanh số (đ) | số đơn | nguồn |
|---|---|---|---|
| Nội thành | 237.780.423.600 | 20.266 | 4 |
| Tín Phát | 54.039.860.000 | 4.027 | 1 |
| Tổng kho | 24.090.308.727 | 1.841 | 1 |
| Quyết chiến | 18.260.579.001 | 1.182 | 1 |
| Đông Á | 17.326.110.240 | 1.243 | 1 |
| Tân Á | 11.501.664.000 | 870 | 1 |
| Miền Bắc | 3.341.256.000 | 248 | 1 |
| Khác | 3.187.120.000 | 196 | 5 |
| Fanpage | 129.850.000 | 10 | 1 |
| Shopee | 0 | 0 | 1 *(tên đã khai, chưa có dòng)* |
| **TỔNG** | **369.657.171.568** | **29.883** | |

**Năm tên ở "Khác" — chủ dự án chốt GIỮ NGUYÊN (11/09/2026):** `Thảo Linh`
(3.059.270.000 đ), `_chua_xac_dinh` (65.300.000 đ),
`Lê Quang Trường 0589691228` (34.800.000 đ), `Nguyễn Thị Minh Bảo`
(14.750.000 đ), `Đinh Thùy Dương` (13.200.000 đ).

Cả năm được khai TƯỜNG MINH vào `Khác`, không để rơi vào đó theo mặc định
— khác biệt thật: khai rồi thì `chua_xep` sạch, nên **một nhân viên mới
vào sau sẽ nổi lên một mình** thay vì lẫn vào đám đã có quyết định. Để mặc
định thì cảnh báo kêu mãi về năm tên đã chốt và tên mới sẽ không ai thấy.

Khai `_chua_xac_dinh` vào `Khác` KHÔNG làm mất việc của P5: cảnh báo
`thieu-nhan-vien` của `gopSoBanHang()` là một cảnh báo KHÁC, vẫn kêu đủ 25
dòng mỗi lượt trích.

Tên chưa khai vẫn KHÔNG được tan biến trong im lặng — `gopTheoLine` luôn
trả `chua_xep` kèm số tiền, và script nạp in danh sách đó mỗi lượt chạy.
Hiện danh sách đó RỖNG: cả 16 tên trên sổ đều đã có line.

### P2 phần (a) — dữ liệu đã nằm trên Firebase, NHƯNG CẦN NẠP LẠI MỘT LƯỢT

> ⚠️ **Số trên Firebase đang là số CŨ.** Lượt ghi đầu chạy khi
> `LUAT_DOANH_SO` còn là `cot-doanh-so-ban`. Sau đó chủ dự án chốt trừ
> chiết khấu, nên `bc/ky` hiện giữ số CHƯA TRỪ. `bc/ky` lưu số ĐÃ TÍNH,
> không tính lại lúc đọc — nên phải chạy lại đúng một lượt:
>
> ```
> node bin/nap-so-legacy.mjs --ghi --doc-lai <sổ 2025> <sổ 2026>
> ```
>
> Lượt này ĐÈ trọn từng kỳ nên chạy lại bao nhiêu lần cũng được, không
> cộng dồn. Bảng line (`bc/quyetdinh/line`) KHÔNG bị ảnh hưởng — nó không
> chứa số tiền nào, không cần nạp lại.
>
> Tổng đúng sau khi nạp lại: **369.657.171.568 đ · 29.883 đơn**.

**Lượt ghi đầu, chủ dự án tự chạy ngày 11/09/2026, cả hai lệnh xanh:**

```
node bin/nap-line.mjs --ghi --doc-lai
  → ✓ đã ghi bc/quyetdinh/line
  → ✓ đọc lại: 10 line · 18 tên

node bin/nap-so-legacy.mjs --ghi --doc-lai <sổ 2025> <sổ 2026>
  → 20/20 kỳ ghi xong, 20/20 kỳ đọc ngược khớp
  → "Mọi kỳ đọc lại khớp."
```

Nên `bc/ky/2025-01/…` tới `bc/ky/2026-08/…` và `bc/quyetdinh/line` đều có
số thật — đường ghi đã chứng minh chạy được đầu-cuối. Đây KHÔNG phải
"script tự nói là đã ghi": `--doc-lai` đọc ngược từng kỳ từ Firebase rồi so
lại tổng doanh số và số đơn. Chỉ còn phải chạy lại một lượt cho đúng luật
doanh số mới (xem khung cảnh báo trên).

Cách lấy khoá để chạy lại về sau (secret của Worker KHÔNG đọc lại được —
Cloudflare cố ý làm một chiều, `wrangler secret list` chỉ trả tên): tạo
khoá mới ở Firebase Console → Project settings → Service accounts →
Generate new private key. Tạo khoá mới KHÔNG vô hiệu hoá khoá cũ, nên
Worker đang chạy không bị ảnh hưởng. Tải file JSON về, rồi:

```
export FB_SA_EMAIL="$(node -e "console.log(require('./khoa.json').client_email)")"
export FB_SA_KEY="$(node -e "console.log(require('./khoa.json').private_key)")"
node bin/nap-line.mjs --doc-lai     # đọc thử, KHÔNG ghi gì — phép thử khoá an toàn
```

`.gitignore` đã chặn `khoa.json`, `*firebase-adminsdk*.json`, `*.pem` và
`*.xlsx` (xem `kiem/gitignore.js`) — nhưng vẫn xoá file khoá sau khi dùng.

### Việc còn lại của P2

1. **Nạp lại `bc/ky` một lượt** cho đúng `LUAT_DOANH_SO` mới — xem khung
   cảnh báo ở mục trên. Đây là việc của chủ dự án (cần khoá).
2. ~~Danh sách nhân viên chuẩn~~ — **ĐÓNG 11/09/2026.** Chủ dự án trả lời
   thẳng thay vì gửi file kế toán: `Thảo Linh` ≠ `Tống Khánh Linh`, và
   `Tống Khánh Linh` hiểu là Fanpage. Bảng line phủ đủ 16/16 tên, không
   còn tên nào chờ ghép.
3. **Phần (b) — biểu đồ — ĐANG LÀM ở nhánh riêng.** Xem mục "Hai nhánh
   chạy song song" ngay dưới.

**Phần (b) — bước 1 (Dashboard) ĐÃ MERGE (11/09/2026, PR #22 + #23, dựng
lại bố cục ở PR #27 + #28):** `engine/src/gop-theo-thoi-gian.mjs` (gộp
doanh số theo ngày/tháng/quý/năm, so cùng kỳ năm trước — thuần, không phụ
thuộc `line.mjs`) + RPC `gopSucKhoeCongTy()` ở Engine +
`GET /api/bao-cao/suc-khoe` ở Gateway + `public/suc-khoe.js` vẽ vào ô
`#o-dashboard` trong khung tab của P3. Ba tab **Ngày / Tháng / Quý** (bỏ
tab Năm — năm đã thành dải chọn riêng), mỗi tab chồng đường kỳ đang xem
lên đúng kỳ đó của năm trước. Toàn công ty, CHƯA lọc theo Line.

Hai điều chốt thêm lúc dựng lại (11/09/2026):

- **Biểu đồ ngày xem mỗi lần MỘT THÁNG.** Vẽ cả 366 ngày lên một trục thì
  "quá dày", không đọc được. Engine chia sẵn `theo_ngay_thang`, vị trí là
  NGÀY TRONG THÁNG để hai năm chồng đúng. Mặc định mở đúng tháng hiện tại;
  tháng chưa có số thì nút vẫn hiện nhưng bấm không được.
- **Dải nút phụ đổi theo tab**: Ngày → `[T1…T12]`, Tháng → `[2026][2025]`,
  Quý → không có (chờ giàu dữ liệu hơn rồi tính).

**Việc của P2 phần (b) — TẤT CẢ ĐÃ XONG, P2 ĐÓNG 11/09/2026:**
1. ~~Chủ dự án tự mở bằng máy thật, xác nhận số đúng~~ — **XONG.** Đây là
   điều kiện ra khỏi P2 (xem "Nguyên tắc làm việc" đầu file: deploy rồi tự
   xác nhận, không phải "code xong" là xong) — chủ dự án đã nghiệm thu.
2. ~~Biểu đồ **số đơn hàng**~~ — **XONG 11/09/2026 (PR #31).** Hai biểu đồ
   riêng xếp dọc trong `#o-dashboard`, dùng chung một dải tab đơn vị, một
   dải nút phụ và một chú giải; KHÔNG gộp hai trục dọc vào một khung. Không
   phải sửa Engine — `so_don` đã nằm sẵn cạnh `doanh_so` ở mọi ô.
   Kèm sửa trục dọc cho cả hai: bước chia làm tròn về 1/2/5 × 10ⁿ (trước ra
   `6.667`, `13.333`), ép bước NGUYÊN cho số đơn, và có sàn 3.000 đ cho
   trục tiền vì cả kỳ dưới 3.000 đ thì bốn mốc cùng ra "0" sau khi chia
   nghìn — ca có thật, sổ 09/2026 có đơn bị chiết khấu hết thành 0 đ.
3. ~~Gộp theo từng Line + bảng xếp hạng~~ — **XONG 11/09/2026 (PR #35 +
   #37), ĐỔI DẠNG NGAY SAU ĐÓ (cùng ngày).** `line.mjs::gopLineTheoThoiGian()`
   lọc `bc/ky` theo nhân viên của từng line rồi gộp qua đúng
   `gop-theo-thoi-gian.mjs` mà Dashboard dùng cho toàn công ty — một đường
   tính, không đẻ phép cộng thứ hai dễ lệch. KHÔNG đụng `gopTheoLine()` cũ:
   hàm kia gộp theo kỳ và tách từng nhân viên, hình dạng khác hẳn. Chỉ
   tháng + năm, không có ngày (xếp hạng theo ngày không ai đọc, mà ×10 line
   là gấp mười dữ liệu mỗi lượt mở). Engine KHÔNG đổi khi đổi dạng vẽ dưới
   đây — vẫn nguyên `gopLineTheoThoiGian()`.

   **Giao diện đổi từ thanh ngang sang HAI VÒNG KHUYÊN LỒNG NHAU** (chủ dự
   án chốt ngay sau khi thấy bảng xếp hạng, cùng 11/09/2026): vòng NGOÀI to
   = kỳ này, vòng TRONG nhỏ = kỳ trước, xếp theo chiều kim đồng hồ từ 12 giờ
   giảm dần, "Khác" luôn ở cuối dù % bao nhiêu. Cùng MỘT line phải cùng MỘT
   màu ở cả hai vòng để so được cơ cấu kỳ này lệch cơ cấu kỳ trước ở đúng
   line nào — tám hue categorical đã qua kiểm CVD của kỹ năng `dataviz`,
   gán CỐ ĐỊNH theo vị trí khai trong `thu_tu` (không theo doanh số hiện
   tại: đổi rank tháng này qua tháng khác không được đổi màu một line).
   Bảng line có tới 10 line mà categorical chỉ an toàn tới 8 — line thứ 9
   trở đi (kể cả "Khác", thường rơi đúng vào đây vì luôn khai cuối) dùng
   chung một màu xám trung tính, đúng luật "quá ~8 lớp thì gộp phần đuôi".
   Line = 0đ ở kỳ nào không vẽ lát ở vòng đó, nhưng vẫn có mặt trong chú
   giải (Shopee trước 09/2026 — biến mất khỏi chú giải thì tưởng công ty
   không còn kênh đó). Nhãn % ghi trực tiếp trên lát CHỌN LỌC (chỉ lát
   ≥10%), lát nhỏ nhường chỗ cho chú giải + rê chuột — đúng "không ghi số
   lên từng điểm" của kỹ năng dataviz.
4. ~~Chấm trung bình trên biểu đồ đường~~ — **XONG 11/09/2026.** Mỗi biểu
   đồ Doanh số/Số đơn có thêm hai chấm "TB" ở một lane riêng bên phải
   (KHÔNG gắn vào trục thời gian — trung bình không phải số của một ngày
   cụ thể): trung bình CHUỖI ĐANG VẼ của kỳ này (có thể chưa đủ ngày) so
   với trung bình CẢ kỳ trước (đã đủ) — chủ dự án chốt "so tốc độ hiện tại
   với mức đã chốt của kỳ trước". Số đơn giữ 1 số lẻ khi làm tròn hiển thị
   ("trung bình 4,3 đơn/ngày" có nghĩa thật, không như số đơn MỘT ngày —
   luôn nguyên); tiền làm tròn về đồng (VND không có đơn vị nhỏ hơn đồng).
5. ~~Lưới nhỏ (small-multiples) từng Line~~ — **XONG 11/09/2026.** Mỗi
   line một biểu đồ đường nhỏ (12 tháng của năm đang xem — `trangThai.nam`,
   KHÔNG ăn theo tab Ngày/Tháng/Quý ở trên, xu hướng cả năm là khái niệm
   riêng), đọc XU HƯỚNG riêng của nó — thứ vòng cơ cấu không nói được (vòng
   cơ cấu chỉ cho biết ai to ai nhỏ ở MỘT kỳ). Kèm nút chuyển **Doanh
   số/Số đơn** áp cho CẢ LƯỚI (không phải mỗi ô tự chọn — 10 line × 2 chỉ
   số cùng lúc là 20 ô, không ai đọc hết được); đổi nút thì thứ tự sắp xếp
   cũng tính lại theo đúng chỉ số đang xem. Số đã có sẵn trong khối `line`
   mà endpoint đang trả, không phải sửa Engine.

   Mỗi ô dùng TRỤC DỌC RIÊNG (theo giá trị lớn nhất của chính line đó):
   hình dạng luôn đọc được dù line to hay nhỏ, đổi lại không so được biên
   độ giữa hai ô — nhưng "ai to ai nhỏ" đã có vòng cơ cấu trả lời. Tháng
   nào line không có dòng nào (nghỉ, chưa có kênh) là NGẮT ĐOẠN, không vẽ
   liền một đường phẳng ở đáy như thể vẫn bán với giá 0 — dùng chung nguyên
   tắc "khoảng trống thật" với mọi biểu đồ khác trong file. Nhãn duy nhất
   là giá trị tháng CUỐI CÙNG có số ("Lines → value at the end", không ghi
   số lên từng tháng — dataviz).
6. ~~Dọn ba field cũ của Engine~~ — **XONG 11/09/2026 (PR #43).**
   `gopSucKhoeCongTy()` không còn trả `theo_ngay` (366 điểm), `theo_nam`,
   `hai_nam` — ba field của bản Dashboard đầu tiên, giữ lại có chủ ý cho
   khoảng giữa hai lượt deploy (bẫy số 4), bỏ đúng lúc đã hẹn: sau khi chủ
   dự án xác nhận bản mới chạy thật. Bỏ luôn `haiNamGanNhat()` (chỉ còn
   tồn tại để tính `hai_nam`, không còn ai gọi) — `cacNamCoSo()` vẫn giữ.

**P2 xem như đóng tại đây.** Việc tiếp theo của Dashboard (nếu chủ dự án
muốn) là P3/P4 dưới, không phải thêm việc mới vào P2 — một ý mới cho biểu
đồ thì mở thành một mục riêng ở "Trạng thái hiện tại", không chèn vào
danh sách đã đóng này.

Engine ĐÃ có sẵn `gopSoBanHang()`, `gopTheoLine()`, `gopSucKhoeCongTy()`,
`gopLineTheoThoiGian()` qua Service Binding (bẫy số 4: hàm Engine lên
trước, Gateway gọi ở lượt merge sau) — bất cứ hàm gộp-theo-Line mới nào lên
Engine ở MỘT lượt merge riêng, Gateway gọi nó ở lượt sau.

### P3 — tải sổ qua trình duyệt: ĐÃ ĐÓNG (12/09/2026)

Chủ dự án mở rộng phạm vi P3 ngay trong phiên (11/09/2026), nên P3 chia
**hai lượt merge**. Lượt 1 xong; lượt 2 còn lại ở cuối mục này.

**Bối cảnh: chủ dự án đã gửi ba sổ thật trong phiên** — sổ 2025 (25.089
hàng), sổ **08/2026** (1.613 hàng) và sổ **09/2026** (615 hàng, tới
20/09), cộng file báo cáo tay `Báo cáo Kinh doanh 2026.xlsx` (58 sheet
kiểu "08.2026 Tín Phát") làm mẫu bố cục. Mọi con số dưới đây đo trên
chính ba sổ đó, không phải số giả lập.

#### Phép kiểm mạnh nhất của P3 — đã chạy, khớp tuyệt đối

Đẩy sổ 08/2026 qua TRỌN đường upload (bộ đọc trong trình duyệt → POST
`/api/tai-so` → Engine → Firebase) rồi đọc ngược:

| Sổ | .xlsx | JSON gửi lên | đọc ở trình duyệt | trọn lượt Gateway | kết quả |
|---|---|---|---|---|---|
| 08/2026 | 0,23 MB | 0,45 MB | 95 ms | 112 ms | **15.818.470.000 đ · 1.150 đơn** |
| 09/2026 | 0,09 MB | 0,17 MB | 37 ms | 34 ms | **5.704.985.001 đ · 445 đơn** |

Con số 08/2026 **trùng khít từng đồng, từng đơn** với `bc/ky/2026-08` mà
script chạy tay của P2 đã nạp — hai đường khác hẳn nhau, cùng một hàm
`gopSoBanHang()`, cùng một con số.

#### Giới hạn kỹ thuật — đã đo, KHÔNG cắt lô

| Sổ | dòng | JSON ma trận | gzip | parse | gộp | CPU |
|---|---|---|---|---|---|---|
| 09/2026 (nửa tháng) | 609 | 0,17 MB | 0,04 MB | 0,9 ms | 6,2 ms | ~7 ms |
| một tháng đầy (mô phỏng) | 2.600 | 0,72 MB | 0,15 MB | 3,0 ms | 15,9 ms | ~19 ms |
| cả năm 2025 | 25.083 | 7,22 MB | 1,54 MB | 85 ms | 176 ms | ~261 ms |

Gói **Workers Paid** (trần 30 s CPU) nên một sổ tháng đi gọn trong MỘT
lượt POST. Cắt lô chỉ làm phức tạp đường ghi và phá luật "đè trọn kỳ
trong một lượt PUT" mà không giải quyết gì. Trần thân request đặt 24 MB.

#### Bốn quyết định nghiệp vụ chủ dự án chốt trong phiên

1. **`FANPAGE 0327339229` / `SHOPEE 0865111033` viết HOA.** Sổ 09/2026
   thật in HOA; bảng line khai chữ thường nên line Fanpage hiện 0 đ trong
   khi 15.700.000 đ rơi sang "Khác". Hai cách viết là MỘT, lấy dạng sổ
   ghi. **Phải chạy lại `node bin/nap-line.mjs --ghi --doc-lai`.**
2. **Chiết khấu là một DÒNG, không phải một phép trừ ẩn.** MISA rải chiết
   khấu ra từng dòng của đơn (`BH72812` sổ 08/2026: 100.000 đ ở cả hai
   dòng). Bảng đơn hàng gộp toàn bộ lại thành đúng MỘT dòng mã
   `Chiết khấu`, giá nhập 0, giá bán mang dấu âm. Cộng các dòng ra đúng
   con số `bc/ky` giữ — bảng đơn và biểu đồ không kể hai câu chuyện khác
   nhau.
3. **Luật đè áp theo TỪNG KỲ** (thay cho "đè trọn kỳ" đọc theo nghĩa cả
   file): kỳ chưa có dữ liệu → ghi mới; kỳ đã có → file mới phải phủ trọn
   khoảng ngày cũ, không phủ thì **từ chối CẢ LƯỢT**; kỳ vắng mặt trong
   file mới → không đụng tới. Tải riêng sổ T10 không xoá T9; file
   1/9–15/10 đè trọn T9 rồi ghi mới T10.
4. **Tiền hiện theo NGHÌN ĐỒNG** (`6.450` = 6.450.000 đ), đúng như file
   báo cáo tay. Giữ tới 3 số lẻ chứ không làm tròn: trên 27.299 dòng của
   ba sổ có 5 dòng không chẵn nghìn (`9.950.001 đ`, `4.090.909,09 đ`).

Và hai quyết định về phạm vi: dòng biến mất khỏi file mới thì **xoá thẳng**
(xuất hiện lại sau này là một dòng mới độc lập); **KHÔNG bơm ngược dòng
hàng cho 20 kỳ legacy** — chủ dự án chốt theo dõi kỳ cũ ở file tay, nên
tab đơn hàng của 2025 và 01–08/2026 rỗng là ĐÚNG, không phải lỗi.

#### Mười sáu cột của bảng đơn hàng — sáu cột chờ P4

`[ngày][số BH][nơi nhập][mã sản phẩm][SL][giá nhập][giá bán][tổng bán]`
`[lợi nhuận][tên khách][SĐT][địa chỉ][hãng][ngành hàng][IMEI][ghi chú]`

Sổ MISA **không có** `nơi nhập`, `hãng`, `ngành hàng`, `ghi chú`, và cột
`mã sản phẩm` của nó thật ra là TÊN hàng (`"Máy giặt LG FX1412N5G"`),
không phải mã. Bốn cột đó cộng `giá nhập`/`lợi nhuận` trả `null` TƯỜNG
MINH và màn hình hiện `—`, không hiện 0 — P4 lấy từ Tracking. Cột
`Lợi nhuận` MISA có in ra nhưng vô nghĩa (bằng đúng doanh số, giá vốn
chưa nhập vào MISA) nên không dùng.

#### Hai nhánh dữ liệu MỚI — ĐÃ PUBLISH lên rules đang chạy (11/09/2026)

| Nhánh | Chứa gì | `.read` / `.write` |
|---|---|---|
| `bc/dong/<kỳ>/<khoá dòng>` | từng dòng hàng — KHÔNG một chữ nào của khách | `false` / `false` |
| `bc/backup/<kỳ>/<mốc>` | ba bản lưu gần nhất của mỗi kỳ | `false` / `false` |

PII vẫn đi đúng chỗ cũ: tên/SĐT/địa chỉ → `bc/khach`, IMEI → `bc/imei`.
Đã kiểm trên sổ thật: **0 SĐT khách, 0 địa chỉ, 0 tên khách lọt vào
`bc/dong`**. Nội dung đã publish qua PR #33 bên repo Tracking (rules dùng
chung một project Firebase).

Dung lượng đo thật: một tháng ≈ 390 KB (`bc/dong`) + 45 KB (`bc/imei`).

**`bc/khach` đổi khoá SAU khi merge lượt 1 — SỬA NGAY TRONG NGÀY (11/09/2026):
`bc/khach/<số chứng từ>` (phẳng) → `bc/khach/<kỳ>/<số chứng từ>` (theo
kỳ).** Lượt 1 đọc TOÀN BỘ nhánh mỗi lần màn "Đơn hàng" mở MỘT kỳ — đo trên
sổ thật: 151 KB/tháng, phẳng thì con số đó cộng dồn mãi mãi (12 tháng đã
1,76 MB, 36 tháng 5,29 MB cho một lượt xem, dù chỉ cần đúng một tháng).
Ghi cũng đổi theo: PUT đè trọn `bc/khach/<kỳ>` cùng lúc với `bc/ky` và
`bc/dong`, KHÔNG còn PATCH phẳng — nhờ vậy một tác dụng phụ tốt: khách của
một dòng đã biến mất khỏi lượt tải mới không còn MỒ CÔI lại trong Firebase
(bản đầu để sót, vì PATCH chỉ thêm/sửa chứ không bao giờ xoá). `luuBanCu()`
và `/api/hoan-tac` cũng lưu/khôi phục theo — hoàn tác thiếu khách sẽ hiện
tên khách của LƯỢT SAU, trông như xong nhưng chỉ xong một nửa.

**Kỳ đã tải qua UI trước 11/09 (trưa) cần TẢI LẠI để `bc/khach` được xếp
đúng kỳ** — dữ liệu cũ vẫn nằm phẳng ở `bc/khach/<số chứng từ>` (mồ côi,
không nhánh nào đọc tới, vô hại) cho tới khi tải lại đúng kỳ đó.

#### Sáu đường ở Gateway, và khoá dòng

```
POST /api/tai-so      nhận ma trận ô → Engine → PUT bc/ky + bc/dong + bc/khach
POST /api/hoan-tac    quay một kỳ về một bản lưu (kể cả khách)
POST /api/xoa-ky      xoá TRỌN một kỳ — lưu bản cũ trước, hoàn tác được
GET  /api/ban-luu     ba bản lưu của một kỳ (chỉ NHÃN, không kèm cây dòng)
GET  /api/ky-co-don   kỳ nào có dòng hàng, gom theo năm → dựng tab
GET  /api/don-hang    bảng đơn hàng ĐÃ TÍNH SẴN của (kỳ, line)
```

**`POST /api/xoa-ky`** — thêm 11/09/2026 cùng lượt sửa `bc/khach`, giải
quyết một lỗ đã thấy trước: tải nhầm sổ (một dòng gõ sai ngày thành
"2031-03" chẳng hạn) sinh ra một kỳ rác nằm lại VĨNH VIỄN — kỳ mới tinh
không có bản lưu nên hoàn tác không giúp gì, và trước lượt này không có
cách nào gỡ nó khỏi tab năm bằng giao diện. Xoá vẫn LƯU BẢN CŨ trước (như
mọi thao tác đè khác), nên xoá một kỳ ĐÃ CÓ dữ liệu thật vẫn cứu được qua
chính `/api/hoan-tac` — không cần một đường cứu hộ riêng. Màn "Nhập sổ
bán hàng" có thêm mục "Các kỳ đã có" để chọn kỳ và bấm xoá.

Khoá dòng đúng công thức CLAUDE.md chốt: **(số chứng từ, tên hàng chuẩn
hoá, lần xuất hiện thứ mấy trong chứng từ)**. "Lần thứ mấy" là cần thật
chứ không phòng xa — `BH71909` sổ 08/2026 có BỐN dòng cùng tên
`"Chân máy giặt Đa Năng - chiều"` với số lượng khác nhau. Tên hàng thật
có dấu chấm/gạch chéo ở **1.360/27.299 dòng** và dài tới **190 ký tự**,
nên khoá thay ký tự Firebase cấm bằng `~` và cắt kèm dấu vân.

#### Ba chỗ đụng với P2(b) — đã xử đúng quy ước

- `src/index.js` cửa chặn method: nới POST cho **đúng hai đường**, suy
  thẳng từ `API_ROUTES` chứ không khai lại danh sách thứ hai. Mọi đường
  khác vẫn 405; đường lạ ra 404 chứ không 405. `kiem/dinh-tuyen.js` bài 1
  đã sửa cho khớp và **giữ nguyên phép canh cho mọi đường khác**.
- `API_ROUTES`: chỉ THÊM năm dòng vào cuối, không sắp xếp lại. Có bài kiểm
  ghim thứ tự để đường của P1 và P2(b) không bị dời.
- `public/index.html`: thêm ba thẻ `<script src>` và hai `<section>`.
  Toàn bộ logic ở `public/doc-xlsx.js`, `public/tai-len.js`,
  `public/don-hang.js`. Không đụng khối `<script>` inline.

#### Quy ước cho P2(b): ô `#o-dashboard`

Ô trống `#o-dashboard` — **P2(b) sở hữu nội dung ô đó**, P3 sở hữu khung
tab. P3 không vẽ biểu đồ nào ở đó.

**Ô đã DỜI (lượt bố cục 11/09/2026):** nó nằm trong `<section
id="manBieuDo" hidden>`, sau tab chính [Biểu đồ], chứ không còn trong tab
con "Dashboard" của bảng đơn hàng nữa. Với `suc-khoe.js` thì không đổi gì
— nó tìm theo id và vẽ SVG có `viewBox` cố định nên nằm trong khối đang ẩn
vẫn ra đúng kích thước. P3 chỉ bật/tắt `#manBieuDo`, không đụng vào bên
trong.

**Đã hoãn lượt vẽ (12/09/2026, sau khi P2(b) đóng).** Trước đó
`suc-khoe.js` tự gọi `/api/bao-cao/suc-khoe` ngay trong
`onAuthStateChanged`, tức mỗi lần đăng nhập đều kéo `bc/ky` của cả hai
năm cho một màn phần lớn lần đăng nhập không ai mở. Nay:

- `suc-khoe.js` phơi ra đúng một cửa `window.SucKhoe.moTab()`;
- `don-hang.js` gọi cửa đó trong `doiManChinh(true)`, tức mỗi lần mở tab
  [Biểu đồ];
- `suc-khoe.js` tự lo chuyện chỉ tải MỘT lần (`duLieu` vừa là bộ nhớ đệm
  vừa là cái chặn), nên bấm qua bấm lại giữa hai tab không thêm lượt gọi
  nào, và `onAuthStateChanged` nổ lại lúc token tự làm mới cũng không.
- Đăng xuất thì quên cả `duLieu` lẫn "tab đã mở" — người sau đăng nhập
  vào cùng trình duyệt không được tự động thấy số của người trước.

Cửa vào là một tên hàm, KHÔNG phải một id: file này không soi `hidden`
của phần tử nào ở ngoài, để hai bên không buộc chặt vào nhau qua tên
phần tử. `kiem/dashboard-ve.js` chạy thật và canh đúng bốn điều trên;
`kiem/bo-cuc-man-chu.js` canh phía `don-hang.js` có gọi — quên gọi thì
tab [Biểu đồ] mở ra trống mãi mãi mà mọi bộ kiểm khác vẫn xanh.

Có thêm hàng CHỌN THÁNG mà file tay không có, vì dữ liệu lưu theo kỳ và
một tháng nặng ~390 KB — mở thẳng cả năm là kéo về ~4,7 MB cho một lượt
xem.

**Hợp đồng đã chạy thật (P2(b) lắp vào 11/09/2026, PR #28) — P3 đọc kỹ
đoạn này trước lượt 2:**

- `public/suc-khoe.js` chỉ đụng BÊN TRONG `#o-dashboard`, không bật/tắt màn
  nào, không đụng `#tabNam` / `#tabLine` / `#tabThang` / `#veDonHang`.
  Muốn dời ô đi đâu trong khung thì cứ dời — nó tìm theo id, không theo
  chỗ đứng. (Đã dời thật ở lượt bố cục: nay nằm trong `#manBieuDo`.)
- Nó tự chạy bằng `firebase.auth().onAuthStateChanged`, không chờ ai gọi
  sang, và đọc `GET /api/bao-cao/suc-khoe` (nguồn là `bc/ky`, KHÁC nguồn
  `bc/dong` của bảng đơn hàng). Nên Dashboard có đủ 2025 + 2026 kể cả khi
  chưa kỳ nào được tải lên qua trình duyệt — cũng vì vậy nó tự giữ NĂM
  riêng ở dải `[2026][2025]`, không ăn theo tab năm của P3.
- **Đã sửa `public/don-hang.js`** (PR #28): bỏ `moMan()`/`dongMan()` phần
  bật tắt màn và bỏ dây vào thẻ `#theDonHang` — màn đó giờ LÀ trang chủ
  nên không còn thẻ để bấm mở, không còn nút "Quay lại". Thay bằng đúng
  một khối `onAuthStateChanged` ở cuối file. Phần còn lại của file không
  ai đụng vào.
- `kiem/id-co-that.js` canh mọi id mà JS đi tìm đều có thật trong
  `index.html` và không id nào khai trùng. Xoá một thẻ mà quên một chỗ
  `getElementById` là lỗi `npm test` không thấy được — nó chỉ nổ trên máy
  thật, đúng lúc đăng nhập.

#### Đọc .xlsx trong trình duyệt — không nới CSP

`public/doc-xlsx.js` là bản port của `bin/doc-xlsx.mjs` (đã chạy trên
40.118 dòng sổ thật ở P2), khác mỗi chỗ giải nén: `DecompressionStream`
thay cho `zlib`. Tự viết vì CSP chỉ cho script từ `'self'` và gstatic —
kéo SheetJS từ CDN là nới một lỗ thật trên bản deploy.

**Đã kiểm giống hệt bản Node trên cả bốn file thật**, kể cả sổ 25.089
hàng. `kiem/doc-xlsx-trinh-duyet.js` dựng một .xlsx thật trong bộ nhớ
(ZIP + deflate + SpreadsheetML) rồi so từng ô giữa hai bộ, và ghim luôn
LUẬT SỐ 1: file đó không được biết "cột 12 là nhân viên".

#### P3 — bốn việc "lượt 2" ĐÃ CHUYỂN SANG P5 (12/09/2026), RỒI LÀM XONG TRONG P4

Bốn việc dưới đây trước ghi là "P3 lượt 2". Chúng đúng nguyên văn phạm vi
**P5 — Chỉnh sửa tay + audit trail** (tên gọi CŨ của slot P5, trước khi
slot đó được định nghĩa lại thành "Doanh số quy đổi + KPI nhân viên" lúc
đóng P4), nên chuyển hẳn sang đó lúc đầu; rồi cả bốn việc thật sự được
LÀM trong P4 (lát "P5-1") vì giá vốn sửa tay cần chúng. Giữ nguyên mô tả
ở đây làm bối cảnh lịch sử, không phải việc còn phải làm.

Chủ dự án đã chốt nội dung, chưa code:

1. **Nút sửa / xoá đơn** trên bảng đơn hàng — để bỏ mã phụ kiện, mã vận
   chuyển khỏi doanh số, hoặc sửa giá nhập.
2. **Khoá chống đè** — cơ chế đã dựng sẵn và có bài kiểm ở lượt 1:
   `doiChieuKy()` nhận tập khoá đã sửa tay từ `bc/quyetdinh/dong/<kỳ>`,
   dòng nào đã sửa thì GIỮ BẢN CŨ và cảnh báo riêng thay vì bị đè. Lượt 2
   chỉ còn phải GHI vào nhánh đó và dựng giao diện. Khoá đặt ở mức DÒNG,
   cảnh báo gom theo ĐƠN (chủ dự án chốt).
3. **Audit trail** — ai sửa gì lúc nào.
4. Dòng đã sửa tay mà biến mất khỏi file mới thì **giữ lại + cảnh báo**
   (ngoại lệ duy nhất của luật "xoá thẳng") — xoá nó là xoá một quyết
   định của người mà không hỏi ai.

Và một quan sát từ sổ thật, để lượt 2 biết trước: hai đơn Shopee của
09/2026 (`BH74228`, `BH74234`, đều là tủ đông Sanaky) có **doanh số 0 đ**
nhưng vẫn đếm là 2 đơn. Cả tháng 9 có 18 dòng 0 đồng, 16 dòng còn lại rõ
ràng là quà tặng/phụ kiện. Chứng từ `BTL` (đoán là *bán trả lại*, 122
dòng ở sổ 2025) cũng 0 đ và vẫn đếm là đơn — số legacy đã tính như vậy
nên P3 giữ nguyên để không phá tính liên tục.

---

### Hai nhánh chạy SONG SONG — P2(b) và P3

Chủ dự án chốt 11/09/2026: **P2(b) (biểu đồ) và P3 (tải file) làm song
song, ở hai nhánh và hai session khác nhau.**

| | P2(b) — biểu đồ | P3 — tải file |
|---|---|---|
| Nhánh | `claude/p2b-bieu-do` | session mới tự đặt |
| Làm gì | ĐỌC `bc/ky` + bảng line → vẽ | NHẬN .xlsx → GHI `bc/ky` |
| Hướng dữ liệu | Firebase → màn hình | màn hình → Firebase |
| Dữ liệu | 20 tháng legacy đã có | từ 09/2026 trở đi |
| Method HTTP | GET | POST |

Hai việc này ngược chiều nhau nên gần như không đụng logic của nhau —
nhưng CÓ ba chỗ đụng file thật. Ai đọc file này trước khi code thì cả hai
nhánh merge được mà không phải gỡ rối.

#### Ba chỗ đụng, và ai sở hữu chỗ nào

**1. `src/index.js` — cửa chặn method. P3 SỞ HỮU.**
Gateway hiện từ chối MỌI method khác GET/HEAD bằng 405, ở cả hai nhánh
`/api/` và file tĩnh. P3 phải nới đúng một đường cho POST; P2(b) KHÔNG
đụng tới khối đó. `kiem/dinh-tuyen.js` đang canh "POST bị 405 ở khắp nơi"
(bài 1) — P3 sửa bộ kiểm đó cho khớp, P2(b) để nguyên.

**2. `src/index.js` — bảng `API_ROUTES`. Cả hai cùng thêm, mỗi bên MỘT dòng.**
Đây là một `Map`, thêm route là thêm một dòng. Va chạm git nếu có thì là
một dòng cạnh nhau, gỡ trong mười giây. Đừng sắp xếp lại bảng, đừng đổi
thứ tự các dòng đang có — đó mới là thứ biến một dòng thành cả khối.

**3. `public/index.html` — MỘT file, hai màn hình. Quy ước bắt buộc:**

- Mỗi màn một file `.js` RIÊNG trong `public/`: P2(b) dùng
  `public/suc-khoe.js`, P3 dùng `public/tai-len.js` +
  `public/don-hang.js` + `public/doc-xlsx.js`. Tên cụ thể không quan
  trọng, chỉ cần MỖI màn một file riêng, không màn nào viết chung vào
  khối `<script>` inline.
- `index.html` mỗi bên chỉ thêm **một thẻ `<script src>`** và **một thẻ
  chứa phần của mình**. Từ PR #28 chỉ còn HAI màn thật: trang báo cáo
  (`#manChu`, là trang chủ) và màn nhập sổ (`#manTaiLen`). P2(b) không có
  màn riêng nữa — nó sống trong ô `#o-dashboard` của trang báo cáo.
- KHÔNG viết logic màn mới vào khối `<script>` inline đang có. Khối đó là
  của phần đăng nhập, để yên.

`kiem/luat-so-1.js` đã được mở rộng sẵn (11/09/2026) để soi cả file `.js`
rời: mỗi file bị kiểm riêng "mọi `fetch()` vào `/api/`", "không chạm
Firebase thẳng", "không mang khoá", và phải được `index.html` nạp thật —
một file mồ côi cũng đỏ. Nên tách file KHÔNG làm hở lưới LUẬT SỐ 1.

#### Luật vẫn áp cho cả hai

- **Bẫy số 4 (hai Worker build song song).** Engine ĐÃ có sẵn
  `gopSoBanHang()` và `gopTheoLine()`, nên cả hai nhánh gọi được ngay,
  không nhánh nào phải chờ. Nhưng nếu một nhánh cần hàm Engine MỚI thì
  hàm đó phải merge TRƯỚC, ở một lượt riêng, rồi lượt sau Gateway mới gọi.
- **Nghiệp vụ ở Engine.** Không nhánh nào được tính tiền ở Gateway hay ở
  trình duyệt. P3 gọi lại ĐÚNG `gopSoBanHang()` — không viết bản thứ hai.
- **Merge thẳng, không chờ nhau.** Nhánh nào xong trước merge trước. Nhánh
  sau `git pull origin main` rồi đi tiếp.

Prompt mở session P3 đã viết sẵn: **`docs/prompt-P3.md`** — chép nguyên
khối trong đó vào một session mới.

### Hạ tầng đang sống — P2 nhận nguyên, không dựng lại

| Thứ | Giá trị | Ghi chú |
|---|---|---|
| Gateway | `reportv2-gateway` → `https://reportv2-gateway.hoangvinhkta.workers.dev` | phục vụ `public/`, endpoint `/api/me` |
| Engine | `reportv2-engine` | riêng tư, `workers_dev = false`, gọi qua binding `REPORT_ENGINE` |
| Secret trên Gateway | `FB_SA_EMAIL`, `FB_SA_KEY` | service account `firebase-adminsdk-fbsvc@tinphattracking...` |
| Cloudflare Access | app self-hosted, destination = **Workers** scope `reportv2-gateway` | đăng nhập bằng **One-time PIN**, allowlist theo TỪNG email (công ty không có domain email riêng) |
| Rules `bc/` | đã publish live | `bc/ky`, `bc/quyetdinh` `.read` theo `vai`; `bc/khach`, `bc/imei` đóng hẳn |
| CI | `.github/workflows/kiem.yml` | `npm test` mỗi lần push |

`npm test`: 11 bộ, 382 đạt, 0 hỏng.

### Năm cái bẫy đã trả giá ở P1 — đọc trước khi chạm vào chúng

1. **Quyền đọc từ `profiles/<uid>/vai`, KHÔNG phải `perms.quantri`.**
   Tracking dùng `vai` (một chuỗi: `quantri`/`quanly`/`saleadmin`/
   `marketing`/`sale`) làm nguồn sự thật; `perms` chỉ là bản chiếu bảy cờ
   (`admin`/`board`/`bedit`/`edit`/`compare`/`summary`/`mkt`) — **không có
   khoá nào tên `quantri`/`quanly` trong `perms`**. Nguồn: `VAI_KN` và
   `admSetVai()` trong `public/index.html` repo Tracking. Đoán sai chỗ này
   làm `/api/me` trả 403 với mọi tài khoản. Reports chỉ nhận `quantri` +
   `quanly` (quyết định chủ dự án — không nới theo
   `VAI_KN.saleadmin.baoCao`).

2. **KHÔNG BAO GIỜ sửa tay `profiles/<uid>` trong Firebase Console.** Ở P1
   việc này đã ghi đè mất hồ sơ thật của chủ dự án (mất `perms`, Tracking
   từ chối đọc `state`/`alias`/`dnhap`/`profiles` cho tài khoản đó). Muốn
   đổi quyền thì dùng chính màn Quản trị của Tracking — `admSetVai()` ghi
   `vai` + `perms` MỘT LƯỢT, không bao giờ lệch nhau. Tự ghi tay là tự tạo
   ra trạng thái nửa cũ nửa mới.

3. **`el.hidden` chết nếu CSS đặt `display` cho chính phần tử đó.** Luật
   của file CSS (author) luôn thắng luật `[hidden]{display:none}` của
   trình duyệt. Đã có tấm lưới `[hidden]{display:none!important}` trong
   `public/index.html` và `kiem/an-hien-man-hinh.js` canh — đừng gỡ.

4. **Merge vào `main` là deploy thật.** Hai Worker nối git integration
   (Cloudflare Workers Builds) — merge xong là Cloudflare tự build và đẩy
   lên production, không cần chạy tay. Cửa chặn nằm ở `[build] command =
   "npm test"` trong `wrangler.toml` — **cả hai file**, vì hai Worker build
   độc lập nên cửa của Gateway không che cho Engine. Bộ kiểm đỏ thì build
   dừng, deploy không chạy, bản đang chạy được giữ nguyên.
   `kiem/cua-chan-build.js` canh cả hai cửa còn đó — đừng gỡ, và đừng
   chuyển chúng lên ô "Build command" của dashboard (ô đó chỉ áp cho nhánh
   production, nhánh phụ không kế thừa — Tracking đã mất gần một giờ vì
   đúng chuyện này).

   **Cách nối trên dashboard.** Ô "Root directory" nằm trong khối *Build
   configuration* ở Settings → Builds của từng Worker — KHÔNG nằm ở wizard
   tạo Worker mới, nên rất dễ tưởng là không có (đã tưởng nhầm một lượt).

   | | Gateway | Engine |
   |---|---|---|
   | Root directory | `/` | `engine` |
   | Build command | (trống) | (trống) |
   | Deploy command | mặc định | mặc định |
   | Version command | mặc định | mặc định |

   Đặt Root directory đúng thì cả ba lệnh mặc định tự trỏ đúng Worker, và
   hết cảnh báo cam "Update wrangler.toml … name = …". Nếu buộc phải để
   Root directory = `/` cho Engine thì **cả** Deploy command **lẫn** Version
   command đều phải thêm `--config engine/wrangler.toml` — thiếu ở Version
   command là nó deploy nhầm sang Gateway.

   Còn một cảnh báo nữa phải để ý: *"This project is disconnected from your
   Git account"*. Repo hiện đúng tên nhưng uỷ quyền GitHub App đã rớt →
   build không chạy. Sửa ở nút **Manage** cạnh dòng Git repository.

   Muốn deploy tay (ví dụ lúc gỡ lỗi) thì vẫn được: `git pull origin main
   && wrangler deploy`, và `wrangler deploy --config engine/wrangler.toml`
   nếu đụng Engine (`cd engine && wrangler deploy` cũng chạy đúng — `npm`
   tự leo lên tìm `package.json`, đã thử cả hai lối).

   **Cạm bẫy của việc nối git: hai Worker build SONG SONG, không theo thứ
   tự.** Một lần merge đụng cả hai thì Gateway có thể lên trước Engine, và
   trong vài chục giây đó Gateway mới gọi một hàm Engine chưa tồn tại →
   lỗi thật cho người đang dùng. P1 không dính vì Engine chỉ có
   `phienBan()`, nhưng từ P2 (Engine bắt đầu có hàm nghiệp vụ thật) thì
   phải để ý: **thêm hàm mới vào Engine và merge TRƯỚC**, lượt merge sau
   mới cho Gateway gọi nó. Đổi tên hoặc xoá hàm Engine thì làm ngược lại.

5. **Thêm tên miền mới phải khai ở API key.** Browser key
   `AIzaSyD2W_zJSmFXVgtlnr3aGAbYbO07bhpWXds` (Google Cloud Console → APIs
   & Services → Credentials) giới hạn theo Website restrictions. Tên miền
   nào chưa nằm trong danh sách thì `signInWithPassword` trả **403**, và
   màn hình chỉ báo "sai email/mật khẩu" — dễ truy nhầm hàng giờ. Danh
   sách hiện có: `price.tinphatcrm.com`, `mkt.tinphatcrm.com`,
   `marketing.hoangvinhkta.workers.dev`,
   `https://reportv2-gateway.hoangvinhkta.workers.dev/*`.

### Việc còn treo, không chặn P2

- PR đồng bộ rules bên repo **Tracking** (nhánh
  `claude/reportv2-p1-foundation-djkhlo`) đang MỞ, chờ chủ dự án merge.
  Rules thật đã publish đúng trên Console rồi; PR này chỉ để file nguồn
  trong repo Tracking khớp với Console, tránh lần sau ai deploy rules từ
  repo đó làm mất nhánh `bc/`.

---

## Chín phase

**Sắp xếp lại 11/09/2026, lần ba cùng ngày** — sau khi P2 (bản cũ) đã
chạy thật và có kết quả (xem "Trạng thái hiện tại"). Chủ dự án gộp lại
theo đúng ba khối việc lớn, không tách nhỏ theo kỹ thuật nữa:

- **P2 = dữ liệu gốc + biểu đồ** — gộp P2 (mốc legacy) và P3 (biểu đồ) cũ
  làm MỘT: có dữ liệu nền rồi phải thấy được ngay bằng biểu đồ, không
  tách hai bước.
- **P3 = cơ chế tải file theo từng thời điểm, nối dài dữ liệu** — nội
  dung P4 cũ (upload UI), đổi tên cho đúng vai trò: đây là cách P2 "sống
  tiếp" theo thời gian, không phải một tính năng tách rời.
- **P4 = phân tích giá vốn, dựa trên dữ liệu P3** — nội dung P6 cũ, buộc
  tường minh vào dữ liệu SỐNG của P3 (không phải dữ liệu legacy của P2)
  — khớp đúng giới hạn dữ liệu thật đã biết: Tracking chỉ có `min_ngay`
  ổn định từ ~07/09/2026, đúng giai đoạn P3 mới bắt đầu tải sổ sống.

Các phase còn lại giữ nguyên nội dung, đổi số: chỉnh sửa tay (P5), sản
phẩm/thương hiệu tuỳ chọn (P6), khai tử V1 (P7).

*(Cập nhật 12/09/2026, lúc đóng P4: nội dung "chỉnh sửa tay" của P5 đã
làm xong bên trong P4 — xem lát "P5-1". Slot số P5 được TÁI SỬ DỤNG cho
nội dung mới, "Doanh số quy đổi + KPI nhân viên", thay vì chèn thêm một
số phase mới và đẩy P6/P7 lùi lại — ít xáo trộn tham chiếu cũ hơn.)*

*(Cập nhật 12/09/2026, lúc đóng P5: P5 đã nghiệm thu. Slot P6 "Sản phẩm,
thương hiệu, cơ cấu" (tuỳ chọn, chưa cam kết) TÁI SỬ DỤNG thành "Dựng lại
tab Tổng hợp + Biểu đồ" — nội dung cũ của P6 DỜI XUỐNG P8 nguyên vẹn,
không mất. Lộ trình từ đây có CHÍN phase (P0–P8), không còn tám.)*

| # | Tên | Ước lượng | Trạng thái |
|---|---|---|---|
| P0 | Chốt sáu quyết định | 1 buổi · không code | ✅ Xong — 11/09 |
| P1 | Nền móng rỗng, chạy thật | 1 tuần | ✅ Xong — 11/09 |
| P2 | Dữ liệu gốc (2025→08/2026) + biểu đồ | 2 tuần | ✅ Xong — 11/09, chủ dự án đã nghiệm thu |
| P3 | Cơ chế tải file doanh số theo thời điểm, nối dài dữ liệu | 1–2 tuần | ✅ Xong — 12/09, chủ dự án đã nghiệm thu |
| P4 | Phân tích giá vốn, dựa trên dữ liệu P3 (chỉ từ ~07/09/2026) | 2 tuần | ✅ Đóng — 12/09 (gồm cả "Chỉnh sửa tay + audit trail" cũ của P5, xem lát P5-1) |
| P5 | Doanh số quy đổi + KPI nhân viên *(định nghĩa lại 12/09/2026 — nội dung cũ đã làm xong trong P4)* | — | ✅ Đóng — 12/09, chủ dự án đã nghiệm thu |
| P6 | Dựng lại tab Tổng hợp + Biểu đồ *(định nghĩa lại 12/09/2026 — nội dung cũ dời xuống P8)* | chưa ước lượng — chưa chốt hết câu hỏi | 🔄 Đang làm — lượt 1–4 xong |
| P7 | Lấy lại tên miền cho V2 *(thu hẹp còn 2 việc, 12/09/2026)* | 1 buổi | 🔄 Lượt 1 (mã + cấu hình) xong 12/09 — chờ chủ dự án bấm lượt 2 |
| P8 | Sản phẩm, thương hiệu, cơ cấu — TUỲ CHỌN, không cam kết | — | ⬜ Chưa xác nhận cần |

---

### P0 — Chốt sáu quyết định ✅

Sáu quyết định (lưu đủ thông tin khách, vai Quản trị/Quản lí, tải file
.xlsx, đè toàn kỳ không mất chỉnh sửa tay, gán thủ công theo Tracking,
`workers.dev` lúc làm) đã chốt và nằm trong `CLAUDE.md`.

**Ra khỏi phase khi:** sáu quyết định ghi vào `CLAUDE.md` — đã làm.

---

### P1 — Nền móng rỗng, chạy thật ✅

Repo private (đã có). Dựng:

- Worker **Gateway** — xác minh Firebase ID token, tra vai trong
  `profiles/<uid>`. Là nơi DUY NHẤT chạm Firebase.
- Worker **Engine** riêng tư — nối Gateway bằng Service Binding, không
  route public, không `workers.dev` riêng.
- Nhánh rules mới, deny-by-default. Nhánh khách (`bc/khach`, `bc/imei`)
  khai tường minh `.read: false` / `.write: false`.
- `kiem/` chép khung bộ kiểm từ Tracking.
- CI chạy `npm test`, chặn build khi kiểm hỏng.
- Cloudflare Access dựng trước khi có người dùng thật.
- Một trang tĩnh: đăng nhập, thấy tên mình, thấy màn hình chủ với các thẻ
  bị khoá (chưa có tính năng nào bật).

Không một tính năng báo cáo nào ở phase này. Đây là phase chứng minh
**đường dây** chạy: trình duyệt → Gateway → quyền → Engine → dữ liệu →
màn hình.

**Bạn nhìn thấy gì:** mở web bằng điện thoại (qua `*.workers.dev`), đăng
nhập bằng tài khoản công ty, thấy tên mình và sáu thẻ xám ghi "chưa có
gì".

**Ra khỏi phase khi:** tự đăng nhập được trên bản deploy thật, đã merge —
**đã làm 11/09/2026**. Chi tiết hạ tầng đang sống và năm cái bẫy đã trả
giá: xem "Trạng thái hiện tại" ở đầu file.

---

### P2 — Dữ liệu gốc (2025 → 08/2026) + biểu đồ

Hai việc, một phase: (a) trích trực tiếp từ **"Sổ chi tiết bán hàng"**
2025 và 2026 (tới hết 08/2026) mà chủ dự án cung cấp — KHÔNG qua UI tải
file, nạp thẳng vào Firebase bằng script; (b) dựng biểu đồ đọc từ đúng dữ
liệu vừa nạp. Không tách hai bước — có dữ liệu nền rồi phải thấy được
ngay, đúng yêu cầu "có dữ liệu trước, không phải tải lên mới tính".

**Phần (a) — trích + nạp:**

**Bước 0 — xác minh nguồn trước khi trích, đừng giả định:** mở file, kiểm
có đúng cột `employee`/nhân viên + số chứng từ + ngày bán + tiền theo
từng DÒNG hay không (khớp `app/modules/importing/raw_reader.py` của
Reports V1, cột `employee` ở vị trí 12). Nếu khớp → đi theo đường dưới.
Nếu hoá ra là workbook kế toán dạng sheet-mỗi-nhân viên (không phải sổ
chi tiết từng dòng) → ĐỪNG đoán cách đọc, dừng lại đọc
`data/chart_gapfill/PROVENANCE.md` trong repo Reports V1 (chỉ tham khảo,
không sửa) — ở đó đã giải sẵn 7 biến thể bố cục và công thức chia lệch
nhau giữa sheet nhân viên/sheet kênh, và trong trường hợp đó KHÔNG có số
đơn (nguồn không cung cấp), chỉ có doanh số.

**Đường trích (khi đúng là sổ chi tiết từng dòng):**

- ngày bán
- số chứng từ (đếm distinct trong ngày, theo nhân viên → số đơn)
- nhân viên (cột có sẵn trên sổ)
- doanh số của dòng (cộng theo chứng từ, theo ngày, theo nhân viên)

**Chuẩn hoá tên nhân viên — dùng danh sách CÓ SẴN trong chính file kế
toán, không tự suy đoán.** Chủ dự án xác nhận file có danh sách nhân
viên; so khớp gần đúng (không phân biệt hoa/thường, không dấu) các biến
thể cách viết trong cột `employee` vào danh sách đó. Tên nào KHÔNG khớp
được rõ ràng → liệt kê riêng, báo cáo lại cho chủ dự án TRƯỚC khi ghi,
đừng tự đoán ghép vào ai. Dòng thiếu hẳn nhân viên (cột rỗng) → gộp vào
một khoá riêng `_chua_xac_dinh`, không bỏ dòng, không gán bừa cho ai.

**Tầng LINE (chốt 11/09/2026) — đơn vị phân tích chính thức.** Doanh số
xem theo LINE, không theo tên nhân viên: line cố định xuyên thời gian, tên
nhân viên trong line thì thêm/bớt/đổi được. Mười line, bảng ánh xạ nằm ở
`bc/quyetdinh/line` (DỮ LIỆU, không phải code), gộp LÚC ĐỌC bằng
`engine/src/line.mjs::gopTheoLine()`. Chi tiết đầy đủ + số thật: xem mục
"LINE" trong "Trạng thái hiện tại" ở đầu file.

**Gộp theo NHÂN VIÊN như file ghi tại thời điểm bán — KHÔNG theo hotline.**
Chủ dự án xác nhận: hotline được bàn giao giữa các nhân viên khi có người
nghỉ, và về lâu dài cần xem được hiệu suất liên tục theo hotline chứ
không vỡ vụn mỗi lần đổi người — NHƯNG file sổ bán hàng không có cột
hotline riêng, nên việc đó cần một bảng ánh xạ (nhân viên → hotline →
khoảng thời gian) chưa tồn tại. **Không tự suy đoán ánh xạ này.** P2 gộp
đúng theo tên nhân viên ghi trên từng dòng; việc xem theo hotline để dành
cho một phase sau, khi có bảng ánh xạ.

KHÔNG khớp mã hàng, KHÔNG cần Tracking, KHÔNG cần bảng giá — xem CLAUDE.md
mục "Khớp mã hàng". KHÔNG cần lưu tên/SĐT/địa chỉ khách cho việc này (dù
kiến trúc chung vẫn cho phép sau — Q1); PII đi qua bộ nhớ tiến trình rồi
bỏ, không log, không ghi ra file trung gian trong repo.

Ghi vào `bc/ky/<YYYY-MM>/<nhân viên>/<ngày>`: `{doanh_so, so_don}` — MỘT
THÁNG là một `<kỳ>`, đúng quy ước sẽ dùng cho P3 sau này (upload sống),
để phần biểu đồ ngay dưới đây đọc được liền mạch bất kể dữ liệu tới từ
đợt nạp này hay từ upload sống sau này. Viết logic gộp này thành MỘT hàm
dùng chung ở Engine — P3 sau này gọi lại đúng hàm đó cho dữ liệu sống,
không viết hai lần.

**Phần (b) — biểu đồ, đọc từ đúng dữ liệu phần (a) vừa nạp:**

**Kỹ thuật: chạy như script offline, không chạy trong runtime Worker.**
20 tháng sổ chi tiết có thể tới hàng chục nghìn dòng — Cloudflare Worker
giới hạn CPU/bộ nhớ khá chặt, không hợp để parse file lớn ngay trong
request. Trích + gộp bằng một script chạy trực tiếp trong phiên làm việc
(không deploy như Worker), rồi ghi kết quả vào Firebase qua REST API bằng
CHÍNH service account đã cấu hình (`FB_SA_EMAIL`/`FB_SA_KEY`) — tài khoản
dịch vụ đi vòng qua rules, không cần route HTTP mới nào.

**Đối chiếu: NỘI BỘ, không cần số tham chiếu ngoài.** Không có số tổng
tách riêng để so — kiểm tính nhất quán của chính phép cộng: tổng các
ngày trong một tháng phải bằng đúng tổng tháng tính trực tiếp từ toàn bộ
dòng của tháng đó (không rơi dòng, không đếm trùng số chứng từ). Chủ dự
án tự xem lại vài tháng trên sản phẩm thật sau khi merge, theo đúng quy
trình đã chốt — không phải điều kiện chặn merge.

**Bạn nhìn thấy gì:** biểu đồ doanh số + số đơn theo nhân viên, từ
01/2025 tới hôm nay, đọc từ `bc/ky` đã nạp; bấm vào một cột thấy chi tiết
ngày. Cuộn được lên tuần/tháng/quý/năm; so kỳ này với kỳ trước, cùng kỳ
năm trước. Không tính lại lúc mở trang — biểu đồ đọc thẳng số đã tính sẵn
ở bước trích.

**Ra khỏi phase khi:** đối chiếu nội bộ (ngày cộng lên tháng) khớp 0 lệch
cho toàn bộ 01/2025–08/2026, danh sách tên không khớp được (nếu có) đã
báo cáo rõ, VÀ biểu đồ hiển thị đúng số đó — so sánh tháng này với tháng
trước, quý này với quý trước ra đúng cho mọi nhân viên.

---

### P3 — Cơ chế tải file doanh số theo thời điểm, nối dài dữ liệu ✅

Tải lên sổ bán hàng thô của **một kỳ hiện tại/tương lai** (từ tháng bắt
đầu dùng V2 hàng ngày trở đi) — qua UI thật trên trình duyệt, không phải
script chạy tay như P2. Gateway trích ĐÚNG hàm đã viết ở P2
(`gop-ban-hang.mjs` hoặc bản kế thừa) — cùng grain, cùng nhánh
`bc/ky/<YYYY-MM>/<nhân viên>/<ngày>`, nối liền vào chuỗi legacy mà không
cần đổi gì ở biểu đồ P2.

Đây là phase chứng minh đường dây UPLOAD chạy đầu-cuối (trình duyệt →
Gateway → Engine → Firebase → màn hình) — thứ P2 không cần vì P2 nạp
thẳng bằng script, không qua UI. Đây cũng là cách chính để dữ liệu "sống
tiếp" theo thời gian — mỗi kỳ mới tải lên là một lần nối dài chuỗi P2 đã
dựng, không phải một tính năng riêng.

**Bạn nhìn thấy gì:** nhập sổ tháng hiện tại, biểu đồ P2 nối tiếp liền
mạch từ tháng trước, không đứt gãy ở mốc chuyển từ legacy sang sống.

**Ra khỏi phase khi:** một kỳ tải qua UI đối chiếu khớp Excel, nối đúng
vào chuỗi thời gian đã có từ P2. — **ĐÃ ĐÓNG 12/09/2026**, chứng cứ và
bàn giao đầy đủ ở `docs/handoff/2026-09-12-P3-dong.md`.

---

### P4 — Phân tích giá vốn, dựa trên dữ liệu P3 (chỉ từ ~07/09/2026) ✅ ĐÃ ĐÓNG 12/09/2026

**Bàn giao đầy đủ: `docs/handoff/2026-09-12-P4-dong.md`.** Mô tả gốc của
phase giữ nguyên bên dưới để khỏi mất bối cảnh vì sao phase được xây thế
này; chi tiết những gì THẬT SỰ đã chạy, quyết định nghiệp vụ đã chốt, lỗi
đã sửa, và việc còn treo — đọc ở file handoff, không lặp lại ở đây.

Chủ dự án xác nhận vẫn cần giá vốn/lợi nhuận, nhưng xây dựa trên đúng dữ
liệu SỐNG của P3 — không phải dữ liệu legacy của P2. Đây khớp đúng một
giới hạn dữ liệu thật đã biết từ trước, không phải trùng hợp: hệ Min
theo ngày bán của Tracking (`min_ngay`) chỉ có bản ghi ổn định từ cron
chạy 20 phút/lượt bắt đầu khoảng 07/09/2026 (xem audit F-03/F-08 và ghi
chú "bản ngày cron chỉ từ 07/09" trong `PROJECT_PROGRESS.md` của Reports
V1) — đúng giai đoạn P3 mới bắt đầu có sổ sống để tải lên. Kỳ trong P2
(2025 → 08/2026) KHÔNG có giá vốn theo ngày để đối chiếu — không phải
lỗi, không phải việc chưa làm, là giới hạn của chính nguồn Tracking.

Nối vào hệ Min theo ngày bán đang có sẵn bên Tracking (`POST
/api/min-ngay`) — không viết lại. Mỗi dòng hàng có giá vốn theo đúng
ngày bán, hoặc nói rõ vì sao chưa có. Đây là nơi bài toán khớp tên hàng
(Q5 — gán thủ công kiểu Tracking) thật sự chạm vào lần đầu — và CHỈ ở
phase này, không ở P2/P3.

**Bạn nhìn thấy gì:** lợi nhuận của một kỳ đã tải qua P3 (≥ 07/09/2026),
cộng danh sách rõ ràng "N dòng chưa có giá vốn, vì lý do gì". Kỳ thuộc
P2 (legacy) ghi rõ "ngoài phạm vi dữ liệu Tracking", không hiện số 0 gây
hiểu nhầm.

**Ra khỏi phase khi:** lợi nhuận một kỳ thật đã tải qua P3 đối chiếu khớp
tay.

---

### P5 — Doanh số quy đổi + KPI theo line — ✅ ĐÃ ĐÓNG 12/09/2026

Nội dung CŨ của slot P5 này — "Chỉnh sửa tay + audit trail" (sửa/xoá
dòng, `bc/quyetdinh/dong/<kỳ>`, giữ-lại-cảnh-báo khi dòng sửa tay biến
mất) — **đã làm xong, gộp vào P4** dưới tên "lát P5-1" (PR-D/PR-E,
`engine/src/sua-tay.mjs`). Không mất — chỉ đổi chỗ ghi.

**Trạng thái: ĐÃ ĐÓNG.** PR #68 (Engine) + PR #69 (Gateway & màn hình) +
PR #71/#72 (nạp bộ số không cần khoá dưới máy) + PR #73 (repair: cache +
mã ngắn), tất cả 12/09/2026. Chủ dự án xác nhận đã nghiệm thu — đối
chiếu tay khớp kỳ 09/2026. **Bàn giao đầy đủ cho P6:
`docs/handoff/2026-09-12-P5-dong.md`.**

#### Công thức — chủ dự án chốt 12/09/2026

```
doanh số quy đổi = lợi nhuận TỪNG DÒNG ÷ hệ số quy đổi của line
```

Hệ số ấy là **tỉ suất lợi nhuận mục tiêu** của line, và đó là cách đọc
con số ra nghĩa:

| nếu line bán | thì quy đổi |
|---|---|
| đúng tỉ suất mục tiêu | **bằng đúng** doanh số thuần |
| lãi dày hơn mục tiêu | vượt lên trên doanh số thật |
| hạ giá để chạy số | tụt xuống dưới |

Lý do nghiệp vụ (nguyên văn ý chủ dự án): một tủ lạnh 30 triệu lãi 1
triệu và một máy giặt 10 triệu cũng lãi 1 triệu — máy giặt cho tỉ suất
lớn hơn hẳn. Chấm theo doanh số thuần thì nhân viên chỉ chạy hàng giá
trị lớn, và còn được phép HẠ lợi nhuận để về số cho nhanh. Chia cho hệ
số bỏ hẳn đường đó.

Ví dụ tính tay chủ dự án đưa, đã ghim thành bài kiểm (`kiem/kpi.js`):
lợi nhuận 1 triệu của Tín Phát ÷ 7,5% = **13.333** nghìn đ.

**KPI tính theo doanh số quy đổi, và tính theo LINE** (không theo từng
nhân viên) — chủ dự án chốt điểm 3.

**Biểu đồ vẫn vẽ bằng doanh số THUẦN** — chủ dự án chốt điểm 4, cố ý
không kéo nguồn doanh số thứ hai vào đó. Nên 20 tháng lịch sử ở tab
[Biểu đồ] không bị ảnh hưởng gì.

#### Bộ số hạt giống (`BANG_KPI_HAT_GIONG`, `engine/src/kpi.mjs`)

| Line | KPI (nghìn đ) | Hệ số | Gia dụng |
|---|---|---|---|
| Nội thành | 15.000.000 | 2% | 8% |
| Tín Phát | 2.700.000 | 7,5% | — |
| 8 line còn lại | 1.300.000 | 5,5% | — |

Tám line còn lại gồm cả **Khác** (gộp 5 tên) và **Shopee** (chưa có dòng
nào tới 08/2026) — chủ dự án chốt "mỗi line 1,3 tỷ, đủ cả 8". Tổng KPI
công ty = **28,1 tỷ/tháng**.

Phép thử xác nhận bộ số đọc đúng chiều: Tín Phát doanh số thuần
54,0 tỷ ÷ 20 tháng = **2,70 tỷ/tháng**, KPI đặt **2,7 tỷ**. Nội thành
237,8 tỷ ÷ 20 = **11,89 tỷ/tháng**, KPI đặt **15 tỷ**. KPI nằm ngay cạnh
doanh số thuần đang chạy — đúng như dự đoán nếu hệ số là tỉ suất mục
tiêu.

**ĐƠN VỊ — chỗ dễ sai 1.000 lần.** `kpi` lưu bằng **ĐỒNG**; ô nhập và
mọi cột trên màn hình nói **NGHÌN đồng**; Gateway nhân 1.000 ở lượt ghi.
`he_so_pt` lưu bằng **PHẦN TRĂM** (`7.5`, KHÔNG phải `0.075`) — hậu tố
`_pt` không để cho đẹp: hai dạng đều là số dương hợp lệ nên lẫn dạng thì
phép chia vẫn chạy và vẫn ra một con số trông bình thường.

#### Tick "gia dụng" — quyết định về MỘT MẶT HÀNG

Chủ dự án chốt: **không** đọc nhãn ngành hàng của Tracking, mà **người
tick từng sản phẩm**. Ô tick nằm TRONG ô Mã sản phẩm, chỉ ở line có khai
`he_so_gia_dung_pt` (hiện chỉ Nội thành). Tick = ăn 8%, không tick = 2%.

Khoá là `khoa_ten` — đúng công thức CLAUDE.md quy định cho loại quyết
định này, nên nó **áp cho MỌI kỳ, kể cả kỳ chưa nhập**: tick một lần,
tháng sau không phải tick lại. Một tick chưa khớp dòng nào KHÔNG phải
"quyết định mồ côi" và KHÔNG sinh cảnh báo — băng mồ côi của P4 chỉ dành
cho quyết định về MỘT DÒNG.

Quyết định này đã xoá luôn bài toán khó nhất: không cần đọc
`category_label`, nên không có chuyện "dòng chưa khớp mã thì không biết
nhóm", và không phải dính vào từ điển 21 nhóm của Tracking.

#### MỘT công thức cho mọi dòng — không luật riêng

P4 đã đặt `loi_nhuan` của từng loại dòng về đúng con số nghiệp vụ của
nó, nên phép chia tự ra đúng mà không cần ai phân loại lại:

| loại dòng | lợi nhuận | → quy đổi |
|---|---|---|
| hàng thật có giá vốn | dương | dương |
| phụ phí cố định | 0 (giá nhập = giá bán) | **0** |
| BTL ghép được | 0 | **0** |
| BTL không ghép | âm | **âm** → trừ |
| chiết khấu gộp | âm | **âm** → trừ |
| dòng 0 đồng (quà tặng) | âm (có giá vốn) | **âm** → trừ |
| chưa có giá vốn | `null` | **`null`**, hiện "—" |

Ba dòng âm **trừ** vào quy đổi của line, và đó là chủ ý: quà tặng kèm và
hàng trả lại là chi phí thật, chúng hạ tỉ suất thật. Thêm luật lọc là
dựng bản luật thứ hai về "dòng nào tính tiền", cạnh bản P4 đã có.

Đáng soi khi đối chiếu tay: dòng gia dụng (÷8%) quy đổi ra **nhỏ hơn**
dòng thường (÷2%) cho cùng một đồng lãi — 1 triệu lãi ra 12,5 triệu ở
gia dụng so với 50 triệu ở hàng thường. Đó là hệ quả tất yếu của phép
chia, và nó đúng nghiệp vụ: gia dụng được kỳ vọng lãi dày, nên lãi 1
triệu ở đó ít đáng kể hơn lãi 1 triệu trên một chiếc tivi mỏng lãi.

#### KPI: mặc định chung + ghi đè từng kỳ

Chủ dự án chốt. Hai tầng (`mac_dinh/<line>` và `ky/<kỳ>/<line>`) hợp
nhất lúc ĐỌC và hợp nhất **theo TỪNG TRƯỜNG** — đặt riêng KPI tháng 9
thì hệ số vẫn là mặc định, không biến mất. Ô mang viền xanh khi con số
là riêng của kỳ đang xem.

Nút "Đặt riêng tháng này" tự TẮT mỗi lần đổi năm/tháng/line (cửa
`doiCho()`): bật ở tab này rồi bấm sang tab khác mà nó còn bật là đặt
một bản ghi đè người dùng không hề muốn, ở đúng một tháng, lặng lẽ.

**Line chưa có hệ số gia dụng thì khai bằng nút "+ thêm hệ số gia dụng"**
trên dải setup. Bản đầu của P5 ẩn ô ấy khi giá trị còn trống, nên không
có đường nào khai nó từ màn hình — con gà và quả trứng, sửa ở lát 3b.
Xoá trắng ô là bỏ hệ số đi, nên không cần nút xoá riêng.

#### Hai nhánh Firebase MỚI

```
bc/quyetdinh/kpi/mac_dinh/<line>     { kpi, he_so_pt, he_so_gia_dung_pt?, boi, luc }
bc/quyetdinh/kpi/ky/<kỳ>/<line>      như trên, chỉ áp cho kỳ đó
bc/quyetdinh/gia-dung/<khoa_ten>     { gia_dung: true, boi, luc }
```

Cả hai nằm dưới `bc/quyetdinh` nên **THỪA HƯỞNG rules đang chạy**
(`.read: quantri|quanly`, `.write: false`, ghi qua Gateway) — không phải
sửa rules rồi publish tay trên Console, bớt đúng một bước có thể quên.
Cùng lý do `bc/quyetdinh/line` đã chọn.

Ba đường Gateway:

```
POST /api/dat-kpi     KPI/hệ số cho một line — mặc định hoặc riêng kỳ   (CHỈ quantri)
POST /api/gia-dung    đánh dấu/rút lại một mặt hàng là gia dụng         (CHỈ quantri)
POST /api/nap-kpi     nạp bộ số mặc định, CHỈ khi nhánh còn rỗng        (CHỈ quantri)
GET  /api/don-hang    (mở rộng) kèm quy đổi + bản kê KPI theo line
```

#### PHẠM VI — đọc trước khi ngạc nhiên vì ô trống

Chuỗi phụ thuộc `quy đổi ← lợi nhuận ← giá vốn ← khớp mã`, mà
`MOC_KHOP_MA = "2026-09"`. Nên **kỳ 09/2026 là kỳ DUY NHẤT có số quy đổi
và số KPI**; 20 tháng 01/2025–08/2026 hiện "—" ở cột quy đổi và ở KPI.
Đây là giới hạn dữ liệu giá của Tracking, không phải việc chưa làm. Tab
[Tổng hợp] nói thẳng câu đó khi chọn một kỳ trước mốc.

#### Bạn nhìn thấy gì

- Tab line: dải setup `KPI · Hệ số quy đổi · (Hệ số gia dụng) · Đạt %`
  trên đầu bảng đơn; cột thứ 10 "Doanh số quy đổi" có số thật.
- Tab Nội thành: thêm một ô tick trong mỗi ô Mã sản phẩm.
- Tab [Tổng hợp]: 8 cột `Line · Doanh số · Số đơn · Dòng hàng · Hệ số ·
  Doanh số quy đổi · KPI · Đạt` + hàng TỔNG.
- Bảng đơn **vẫn đúng 19 cột** (ô tick nằm trong ô Mã, không thành cột
  thứ 20 — một cột chỉ có ở một tab sẽ phá bề rộng cố định của P4).

#### Ra khỏi phase khi — ✅ ĐẠT 12/09/2026

Chủ dự án đã nạp hạt giống, mở kỳ 09/2026 và **đối chiếu tay khớp**.
Công thức thì đã chốt và đã chạy — phần còn lại là phép nghiệm thu, và
chủ dự án đã xác nhận.

#### Chưa làm, và cố ý chưa làm — chuyển sang P6

Bốn cột còn lại của sheet "Summary" — **target thưởng, ngày công,
lương** — chưa có nhánh dữ liệu nào lưu. Chủ dự án chưa chốt nguồn cho
chúng (nhập tay qua một màn hình mới? tải .xlsx theo kỳ? nối vào một hệ
thống khác?) và chưa chốt có cần app TÍNH lương hay chỉ HIỆN LẠI con số
nhập vào. Không bịa cột rỗng cho đủ hình ở P5 — **P6 mở rộng đúng việc
này** (thêm "Phụ cấp", tách "Lương cứng" riêng), xem mục "P6" bên dưới.

---

### P6 — Dựng lại tab [Tổng hợp] + tab Biểu đồ *(đặc tả 12/09/2026, chưa chốt hết)*

**Trạng thái: LƯỢT 1 XONG (12/09/2026)** — tab [Tổng hợp] 15 cột, sắp
theo doanh số thuần giảm dần. Sáu câu hỏi của
`docs/handoff/2026-09-12-P5-dong.md` mục 6 đã có câu trả lời, chép lại ở
mục "Sáu câu hỏi" bên dưới.

Rào kỹ thuật mà handoff lo — "cột Tỉ lệ tồn kho cần sửa REPO TRACKING
trước" — **KHÔNG còn**: chủ dự án chốt công thức chỉ dùng số liệu sẵn có
trong V2 (cột `Nơi nhập` của P4), nên không phải mở nhánh xuất mới bên
Tracking, không phải deploy hai repo theo thứ tự.

#### Yêu cầu chủ dự án, nguyên văn rút gọn (12/09/2026)

**1. Tab [Tổng hợp] — sắp Line theo doanh số giảm dần** (thay cho thứ tự
cố định `thu_tu` hiện tại).

**2. Tab [Tổng hợp] — đổi thành 15 cột, đúng thứ tự:**

```
Line · Số đơn · Số sản phẩm · Doanh số thuần · Lợi nhuận ·
Doanh số quy đổi (highlight) · Tỉ lệ tồn kho · KPI · Đạt · Vs. Tháng trước ·
Thưởng · Ngày công · Lương cứng · Phụ cấp · Tổng lương
```

So với 8 cột hiện tại (`Line · Doanh số · Số đơn · Dòng hàng · Hệ số ·
Doanh số quy đổi · KPI · Đạt`): đổi thứ tự, đổi tên "Dòng hàng" →
"Số sản phẩm", BỎ cột "Hệ số" (xác nhận trước khi bỏ — xem handoff),
thêm MỚI: Lợi nhuận, Tỉ lệ tồn kho, Vs. Tháng trước, Thưởng, Ngày công,
Lương cứng, Phụ cấp, Tổng lương.

**3. Từ cột "Thưởng" trở đi: công thức tự động, SAU KHI dựng xong 1–2.**
Chủ dự án sẽ cho công thức/nguồn dữ liệu khi layout đã có — **không bịa
công thức trước khi được cho**, xếp chỗ (giữ "—") đúng cách P4 từng xếp
chỗ cho "Doanh số quy đổi" trước khi P5 có công thức.

**4. Tab Biểu đồ — dựng SAU khi tab [Tổng hợp] xong.** Chưa có mô tả nội
dung cụ thể nào cho tab này — PHẢI HỎI trước khi bắt tay phần này.

#### Sáu câu hỏi của handoff — CHỦ DỰ ÁN ĐÃ TRẢ LỜI 12/09/2026

Đây là các chốt nghiệp vụ của P6. Không mở lại, không đoán lại.

**1. "Số sản phẩm" = TỔNG SỐ LƯỢNG bán ra** (`so_luong` cộng lại), không
phải số dòng hàng. Trường `so_dong` cũ vẫn giữ trong bản kê Engine — nó
là thứ đối chiếu với bảng đơn; chỉ màn hình thôi hiện nó.

Hai luật đi kèm, session này chốt theo đúng thiết kế sẵn có của P4 (ghi
ra vì chúng ĐỔI CON SỐ, không phải chi tiết trình bày):
- Dòng **chiết khấu** và dòng **phụ phí cố định** KHÔNG đếm — cả hai
  không phải mặt hàng, và `dungBangDon()` gán cứng `so_luong: 1` cho
  dòng chiết khấu gộp nên đếm nó là mỗi đơn tự mọc thêm một "sản phẩm"
  không hề bán ra.
- Dòng **BTL** CÓ đếm, kể cả số âm (`btl.mjs` đặt SL về 0 hoặc −1) —
  phép cộng vì vậy ra SỐ LƯỢNG THỰC BÁN.

**2. "Tỉ lệ tồn kho" = doanh số thuần của hàng BÁN RA TỪ KHO ÷ tổng
doanh số thuần.** Chủ dự án chốt thêm: **chỉ lấy số liệu sẵn trong V2**.

Đó là câu trả lời gỡ hẳn rào kỹ thuật mà handoff lo (sửa repo Tracking,
mở nhánh xuất có số lượng tồn): **KHÔNG cần đụng Tracking**. "Bán ra từ
kho" = cột `Nơi nhập` ghi đúng chữ `"Kho"`, nhãn mà `chonNoiNhap()` của
P4 đã đặt từ chính dữ liệu Tracking đang chảy sang. Định nghĩa bám đúng
cột đang hiện nên **đối chiếu tay được**: lọc cột Nơi nhập trong tab của
line rồi cộng cột Tổng bán, ra đúng tử số.

Hệ quả cố ý: vận chuyển và lắp đặt cũng mang nhãn "Kho" (P4 — "công của
chính nhà mình, xuất từ kho") nên nằm trong tử số. Đúng như cột đang
hiện, và đó là điều kiện để phép kiểm tay khớp.

Tỉ lệ để **`null` (hiện "—") khi KHÔNG dòng nào biết nơi nhập** — kỳ
trước `MOC_KHOP_MA`, hoặc Tracking hỏng. Hoá 0% ở đó là để một ô trống
nói "line này không bán đồng nào từ kho", một câu sai hẳn. Biết một phần
thì vẫn ra tỉ lệ, kèm dấu `*` nói còn bao nhiêu tiền hàng chưa rõ nguồn
(tỉ lệ thật có thể cao hơn).

**3. "Vs. Tháng trước" so bằng DOANH SỐ THUẦN.** Chọn đại lượng này có
một cái lợi mà quy đổi/lợi nhuận không có: doanh số thuần có đủ từ
01/2025, nên cột so được NGAY ở kỳ 09/2026 — không vướng biên
`MOC_KHOP_MA` như handoff đã cảnh báo.

Hiện bằng **phần trăm chênh**, kèm mũi tên và màu (▲ xanh / ▼ đỏ); số
tháng trước nằm ở `title`. Ba trạng thái, ba câu khác nhau: chưa đọc
được kỳ trước → "—"; tháng trước bằng 0 mà tháng này có số → **"mới"**
(không chia được, nhưng cũng KHÔNG phải "chưa biết"); có số → phần trăm.

Hàng TỔNG so với **toàn bộ** kỳ trước, cộng cả line tháng này không có
đơn nào — lọc theo line có mặt là so một tháng đủ với một tháng đã bị
cắt bớt, và con số chênh sẽ dương lên giả tạo đúng bằng phần bị cắt.

**4. Cột "Hệ số" — BỎ HẲN khỏi [Tổng hợp].** Nguyên văn: "Bỏ ở tổng hợp.
Tôi không cần theo dõi hệ số này ở tổng hợp." Vẫn xem và sửa được trên
dải setup của từng tab line, nên không mất đường vào.

**5. Năm cột Thưởng/Ngày công/Lương cứng/Phụ cấp/Tổng lương — lượt 1 chỉ
xếp chỗ, lượt 2 (cùng ngày 12/09/2026) đã có công thức đầy đủ.** Xem
mục "Công thức lương" ngay bên dưới.

**6. Tab Biểu đồ — làm SAU.** Nguyên văn: "Sau khi làm xong các việc
trên sẽ làm." Vẫn **chưa có mô tả nội dung nào** — session làm phần đó
PHẢI hỏi thẳng trước khi bắt tay, và nhắc lại chốt P5 ở ngay dưới đây
(biểu đồ vẫn vẽ bằng doanh số THUẦN).

#### Công thức lương — chủ dự án chốt 12/09/2026 (lượt 2)

**PHÂN LOẠI THEO HỆ SỐ QUY ĐỔI, KHÔNG THEO TÊN LINE.** Đây là chốt quan
trọng nhất, và là một lần chủ dự án ĐỔI Ý có chủ đích. Yêu cầu đầu tiên
là một danh sách tên ("tính cho mọi nhân viên trừ Nội thành, Fanpage,
Shopee") — rồi chính chủ dự án đổi sang:

> *"Thay vì phân biệt kiểu A và B thì hãy để thế này cho dễ phân loại
> hơn: nhân viên hệ số 7,5% tính lương theo cách A, hệ số 5,5% tính theo
> cách B. Riêng Nội thành không nằm ở 2 cách trên thì tạm thời không
> tính. Áp dụng cho toàn bộ, để nếu sau này có nhân viên mới tôi chỉ cần
> nhập hệ số là hệ thống tự động hiểu được cách tính lương cho nhân viên
> mới luôn, không phải code lại."*

Nên `engine/src/luong.mjs` **không chứa một tên line nào**, và
`kiem/luong.js` canh đúng điều đó bằng một bài kiểm riêng. Hệ quả phải
biết: **Fanpage và Shopee đang mang hệ số 5,5% nên chúng CÓ lương** —
khác bản đầu của yêu cầu. Muốn một line thôi tính lương thì **đổi hệ số
của nó** trên dải setup; đó là công tắc đúng chỗ, không phải sửa repo.

**Bậc thưởng** — theo cột Đạt (= doanh số quy đổi ÷ KPI):

| Đạt | Cách A (hệ số 7,5%) | Cách B (hệ số 5,5%) |
|---|---|---|
| < 100% | 0,15% | 0,30% |
| ≥ 100% | 0,20% | 0,40% |
| ≥ 110% | 0,25% | 0,45% |
| ≥ 120% | 0,30% | 0,50% |

`Thưởng = doanh số quy đổi × hệ số bậc + thưởng nóng`. Line chưa đặt KPI
ăn bậc NỀN (không mất thưởng — "chưa đặt mục tiêu" khác "không bán được
gì").

**Thưởng nóng — mốc CỐ ĐỊNH** (chủ dự án chọn phương án (a) khi được hỏi
thẳng giữa "cố định" và "tỉ lệ theo KPI"). Cách B: quy đổi ≥ 1,5 tỷ →
+500 nghìn; ≥ 2 tỷ → **tổng** 1 triệu (KHÔNG cộng dồn thành 1,5 triệu).
Mốc của cách A suy MỘT LẦN từ tỉ lệ hai con số ấy so với KPI của B, rồi
đóng băng:

```
1,5 tỷ ÷ 1,3 tỷ = 115,38%  →  A: 2,7 tỷ × 115,38% = 3.115.384.615 đ
2,0 tỷ ÷ 1,3 tỷ = 153,85%  →  A: 2,7 tỷ × 153,85% = 4.153.846.154 đ
```

Cố định chứ không tính lại theo KPI đang áp — KPI sửa được từng kỳ, nên
buộc mốc chạy theo KPI là hạ KPI một tháng thì mốc thưởng nóng tự tụt
theo, một khoản tiền đổi mà không ai bấm gì. `kiem/luong.js` ghim CẢ tỉ
lệ lẫn con số tuyệt đối.

**Ngày công** — Quản trị gõ tay, riêng từng tháng. Ô nhập nằm ngay trong
bảng [Tổng hợp]; ghi `bc/quyetdinh/cong/<kỳ>/<line>` qua
`POST /api/dat-cong` (**chỉ `quantri`**, cùng mức `dat-kpi` vì nó là vế
nhân của lương cứng và phụ cấp). KHÔNG có tầng "mặc định chung" như KPI:
một tháng có bao nhiêu ngày công là chuyện của đúng tháng ấy, nên `ky`
bắt buộc. Ô trống = XOÁ hẳn (về "chưa nhập"), khác hẳn gõ số 0.

**Lương cứng** = `4.500 × ngày công ÷ 26`, **chia đều CẢ HAI CHIỀU**
(chủ dự án chọn phương án (a)): thiếu ngày thì trừ theo tỉ lệ, vượt thì
cộng theo tỉ lệ.

**Phụ cấp** = `30 × min(ngày công, 26)` — có TRẦN. Đây là chỗ phụ cấp
khác lương cứng: làm thêm ngày được thêm lương, không được thêm phụ cấp.

**Tổng lương** = Thưởng + Lương cứng + Phụ cấp. Chỉ có số khi cả ba
khoản đều biết — cộng một tổng còn thiếu khoản rồi gọi nó là "Tổng
lương" là đưa ra con số nhỏ hơn sự thật mà không dán nhãn thiếu.

**Highlight ba mức** ở ô "Đạt" khi vượt KPI (100 / 110 / 120%), xanh đậm
dần. Tô ở ô đó chứ không tô cả hàng — cột Doanh số quy đổi đã có nền
riêng, tô cả hàng là đè lên nó. Ba mốc cũng đúng ba mốc đổi bậc thưởng
nên màu đọc được thành "line vừa lên một bậc".

**Cột Ghi chú** (thứ 16) ghi hệ số thưởng THỰC được áp và phần thưởng
nóng đã cộng sẵn vào cột Thưởng — ví dụ `Cách B · 0,45% · đã gồm 500
thưởng mốc 1,5 tỷ`. Không chạm mốc thì không ghi gì về mốc. Engine trả
từng mảnh rời (`cach`, `he_so_thuong_pt`, `moc_nong`, `nguong_nong`,
`thuong_nong`); ghép thành câu là việc của màn hình.

**Ba lối ra "—", ba câu khác nhau** — không lối nào được thành số 0:
hệ số không thuộc cách nào (cả nhóm trống); kỳ chưa có quy đổi (thưởng
trống, lương cứng và phụ cấp vẫn có); chưa nhập ngày công (lương cứng và
phụ cấp trống, thưởng vẫn có).

#### Lượt 1 đã làm gì (12/09/2026)

**Engine** (`engine/src/kpi.mjs`) — bản kê `tom_tat_kpi.line` mọc thêm:
`so_san_pham`, `loi_nhuan` + `don_thieu_loi_nhuan`, `doanh_so_tu_kho` +
`doanh_so_ro_nguon` + `doanh_so_chua_ro_nguon` + `ty_le_ton_kho_pt`.
Hàng `tong` cộng đủ các trường ấy. Thêm hai bảng cạnh `line`:

- `tom_tat_kpi.thu_tu` — thứ tự line SẮP SẴN theo doanh số thuần giảm
  dần. Sắp ở Engine, không ở màn hình: "sắp theo cái gì" là một luật đọc
  số (LUẬT SỐ 1).
- `tom_tat_kpi.vs_line` — cột "Vs. Tháng trước", khoá theo tên line, phủ
  **mọi** line chính thức. Để RIÊNG chứ không nhét vào `line`, vì một ca
  thật: line bán 500 triệu tháng trước rồi tháng này không có đơn nào sẽ
  KHÔNG có mục trong `line` (bản kê ấy chỉ gom line có đơn) — nhét vào
  đó thì đúng con số đáng nhìn nhất, một line vừa sập hẳn, lại là con số
  duy nhất không hiện ra. Thêm mục rỗng vào `line` cũng không phải cách
  sửa: `gopKpiToanCongTy()` cộng KPI của mọi line có mặt ở đó, nên tổng
  KPI sẽ phình theo những line không chạy tháng này.

**Gateway** (`src/index.js`) — `kyTruoc()` (phép lịch, không phải luật
nghiệp vụ) và `docDoanhSoLineKyTruoc()`: đọc `bc/ky/<kỳ trước>`, TRỪ
phần xoá tay (`tinhTruXoaTay`, y như Dashboard — không trừ thì tháng
trước đọc ra con số cao hơn thứ chính màn hình ấy hiện khi mở tháng đó),
rồi gộp theo line bằng `gopTheoLine` — **hàm Engine ĐÃ CÓ từ P2**. Chỉ
gọi khi ở tab [Tổng hợp]; tab line không tốn lượt đọc nào. Nguồn hỏng
thì cột để trống, KHÔNG chặn cả bảng đơn (cùng kỷ luật với bảng KPI).

**Bẫy số 4 đi đường nào:** tham số mới `doanhSoLineKyTruoc` đứng CUỐI
chữ ký cả hai đường Engine, và Gateway chỉ gọi hàm Engine đã có — không
mở hàm Engine mới ở cùng lượt merge. Nên giữa hai lượt deploy song song,
điều xấu nhất là cột "Vs. Tháng trước" trống một lúc, không phải 503.

**Bộ kiểm mới:** `kiem/tong-hop.js` (80 bài) — công thức hai cột mới,
ba lối ra `null`, thứ tự sắp, 15 cột đúng tên đúng thứ tự, và một lượt
CHẠY THẬT `veTongHop()` trên DOM giả (đúng lối `kiem/dashboard-ve.js`)
để canh mọi hàng đủ 15 ô: lệch một ô là mọi con số từ đó trở đi đọc sang
sai tên cột, và chỉ chạy thật mới thấy.

#### Biểu đồ — chủ dự án chốt 12/09/2026 (lượt 3)

**Bỏ hẳn tab chính.** Trước đây có hai tab [Báo cáo doanh số] / [Biểu đồ];
nay chỉ còn MỘT màn. Biểu đồ nằm ngay dưới bảng, trong cùng
`#manBaoCao`, và **chỉ hiện ở tab [Tổng hợp]** — ở tab một line thì bảng
19 cột đã rất dài, thêm biểu đồ bên dưới là phải cuộn qua hàng trăm dòng
mới thấy.

**Kỳ do màn báo cáo điều khiển.** Hàng nút năm/tháng vốn có của màn báo
cáo giờ lái cả biểu đồ: `don-hang.js` gọi `window.SucKhoe.datKy(ky)` mỗi
lượt `taiKy()`. Dải nút năm/tháng RIÊNG của Dashboard (`skDaiPhu`) bỏ
hẳn — một màn hình có hai bộ chọn kỳ là chỗ chắc chắn có lúc chúng lệch
nhau. Cùng lý do bỏ `datMacDinh()`: hai chỗ cùng đoán một mặc định là hai
chỗ sẽ đoán lệch.

Hai cửa vào giữa hai nhánh, không có cửa thứ ba: `SucKhoe.datKy(ky)` và
`SucKhoe.hien(co)`. Cửa cũ `moTab()` chết cùng tab.

**Đơn vị thời gian** giữ cả ba: Ngày = tháng đang chọn; Tháng = 12 tháng
của năm đang chọn; Quý = 4 quý của năm đang chọn. Mặc định là **Ngày**.

**Một khung, hai tab chỉ số.** Doanh số và Số đơn gộp vào một khung
(trước đây vẽ cả hai chồng dọc, khối cao gấp đôi). Hàng tab chỉ số dùng
CHUNG cho cả biểu đồ lớn lẫn lưới nhỏ — lưới không còn bộ chọn riêng.

**Hai cột:** biểu đồ lớn bên trái (3fr), cụm "Xu hướng theo Line" bên
phải (2fr); dưới 1000px thì xếp dọc.

**Lưới nhỏ đồng bộ cả khung thời gian.** Chủ dự án chốt "xu hướng line
chỉ làm theo ngày + tháng" — nên Engine mọc thêm
`line.theo_ngay_thang` (`gopLineTheoThoiGian` trong `line.mjs`). Chú
thích cũ tại chỗ ghi "CHỈ tháng và năm, KHÔNG có ngày: xếp hạng theo ngày
không ai đọc, mà chuỗi ngày × 10 line là gấp mười lần dữ liệu" — cả hai vế
đều đã đổi, và lý do ghi ngay trong file. Ở đơn vị **Quý** lưới nói thẳng
một câu thay vì hiện một khung thời gian khác với biểu đồ bên trái.

**Bỏ "Cơ cấu theo Line"** (hai vòng khuyên lồng nhau) — xoá hẳn 143 dòng
chứ không giấu sau một cờ, kèm bảng màu categorical chỉ nó dùng.

**Chiều cao ĐO theo màn hình, không đoán bằng px cố định** (chủ dự án chốt
cùng ngày, lượt sửa hiển thị). Hai yêu cầu — "hai cụm phải cân nhau" và
"mở trang ra thấy cả bảng lẫn biểu đồ, không phải cuộn" — là MỘT phép
chia: `canhCaoKhoi()` lấy phần màn hình còn lại dưới bảng
(`getBoundingClientRect().top` so với `window.innerHeight`, cùng cách
`dieuChinhCaoBang()` tính khung bảng đơn), trừ phần đệm và dải nút, rồi ép
hai cột CÙNG chiều cao ấy.

Biểu đồ lớn vì vậy không còn `viewBox` cao cố định 200: chiều cao hệ toạ
độ tính lại theo TỈ LỆ của khung vẽ, nếu không SVG giữ tỉ lệ cũ và tự chừa
dải trắng — đúng triệu chứng "cột trái trông hụt". Lượt đo gọi lại lượt
vẽ, mà lượt vẽ lại gọi lượt đo, nên có chốt `dangCanh` chặn vòng lặp và
ngưỡng 6px chặn rung.

**Kẹp GIỮA sàn và TRẦN (200–300px).** Bản đầu chỉ có sàn — `max(sàn, chỗ
còn lại)` — và chủ dự án bắt được ngay khi mở thật: *"vẫn không khác gì và
thậm chí còn to hơn"*. Trên màn CAO, "chỗ còn lại" lên tới 600px và biểu đồ
ăn hết, tức nó phình to ra đúng lúc lẽ ra phải gọn lại. "Lấp đầy màn hình"
không phải điều được yêu cầu; điều được yêu cầu là "thấy hết mà không phải
cuộn", và một biểu đồ 600px không giúp gì cho việc ấy.

Cùng lượt sửa: phần nằm DƯỚI khối (đệm đáy của khung trang) nay ĐO thật
bằng `scrollHeight` thay vì đoán bằng một hằng số 14px — không trừ nó ra
thì khối tính ra vừa khít đáy màn hình, nhưng đệm của khung trang vẫn đẩy
trang dài thêm và người dùng VẪN phải cuộn.

Đo trên năm cỡ màn: 858px → cột 257, đáy trang 858 (lọt); 900 → 299, lọt;
1200 và 1440 → chặn ở trần 300, đáy trang 901 (lọt, còn dư); 700 → chạm
sàn 200 và còn phải cuộn 101px — đó là đánh đổi cố ý của cái sàn. Cụm lưới nhỏ có van an
toàn riêng (`overflow-y: auto`) — nó cuộn trong chính nó thay vì đẩy cả
trang dài ra. Ô nhỏ hạ từ 56 xuống 44 đơn vị: mười ô xếp 3–4 cột là 3–4
HÀNG, nên mỗi ô cao thêm 12px là cả cụm cao thêm gần 50px.

#### Hình thức biểu đồ — chủ dự án chốt 12/09/2026 (kèm ảnh mẫu)

**Đường CONG, và cong bằng phép nội suy ĐƠN ĐIỆU (Fritsch–Carlson).** Bản
đầu dùng Catmull-Rom: trơn, đi qua đúng mọi điểm, nhưng VỌT LỐ giữa hai
điểm — đo trên chuỗi thử `[100,60,80,20,50]`, đáy thật là 20 mà đường võng
xuống 15. Trên biểu đồ TIỀN đó là vẽ ra một con số không có trong sổ. Luật
dễ sót nhất của phép đơn điệu: tại điểm CỰC TRỊ độ dốc phải bằng 0, nếu
không đường còn "đà" đi xuống lúc đã chạm đáy — phép kẹp chuẩn không cứu
được ca ấy vì nó chỉ co tay nắm khi hai đoạn cùng chiều.
`kiem/dashboard-ve.js` mục 15 ghim tám chuỗi, canh cả TAY NẮM Bézier chứ
không chỉ điểm mút.

**Kỳ trước: liền nét, khác màu, mờ hơn** — bỏ nét đứt. Cặp màu
`#2563eb` / `#7da2e3` (cùng họ xanh của trang, không cam như ảnh mẫu) đã
chạy qua `validate_palette.js` của kỹ năng dataviz: đạt dải sáng, đạt sàn
bão hoà, ΔE 19,9 mắt thường và 13,7 ca tritan. Bỏ nét đứt nghĩa là hai
chuỗi chỉ còn phân biệt bằng MÀU, nên chú giải thành bắt buộc. **Đổi màu ở
đây thì đo lại, đừng chọn bằng mắt.**

Đường mảnh hơn (2 / 1,6), chấm nhỏ hơn (r 2,2 / 1,8).

**Nhãn trục viết gọn: `2.000.000` → `2B`** (B tỷ, M triệu, K nghìn). Lý do
là DIỆN TÍCH — nhãn cũ chiếm 64px lề trái, nhãn mới cho phép hạ `LE_TRAI`
xuống 40. Số đầy đủ vẫn còn nguyên ở `<title>` rê chuột.

**Dồn khoảng trống (chủ dự án khoanh đỏ ba chỗ):**
- Ba thẻ `<p>` RỖNG (`#loiDonHang`, `#bangConNo`, `#skLoi`) vẫn chiếm trọn
  lề trên + lề dưới ở trạng thái bình thường — cộng lại gần 70px giữa hàng
  tab và bảng. `:empty { display: none }` thay vì bỏ thẻ: chúng phải còn
  trong DOM để mã vá chữ vào tại chỗ.
- Chú giải dời lên CÙNG hàng với hai dải nút, dồn sang mép phải — nửa phải
  hàng nút vốn bỏ không, còn chú giải thì chiếm trọn một dòng riêng.
- Lưới nhỏ: `grid-auto-rows: 1fr` + `align-content: stretch` nên các hàng
  chia đều chiều cao cột, và `canhCaoKhoi()` tính luôn chiều cao hệ toạ độ
  của MỘT ô theo số hàng thật — cụm lấp đầy thay vì xếp sát mép trên.
- Trần khối nới 300 → 420: chỗ vừa dọn được trả về cho hình vẽ.

#### Bố cục — ba lượt sửa trượt, và vì sao (12/09/2026)

Bố cục khối biểu đồ tính bằng phép ĐO lúc chạy. Bộ kiểm trong `kiem/` chạy
trên DOM giả KHÔNG có bộ dựng flex/grid, nên nó canh được phép tính mà
không thấy được kết quả — **ba lượt sửa liên tiếp đều trượt vì lý do đó**,
và chỉ lộ ra khi chủ dự án mở bằng máy thật. Hai lỗi thật, cả hai chỉ tìm
ra khi CHỤP ẢNH:

1. **Đo lúc bảng chưa vẽ xong.** `taiKy()` báo kỳ sang khối biểu đồ TRƯỚC
   khi nó gọi máy chủ lấy bảng (cố ý — hai khối tự tải phần của mình). Nên
   lượt đo đầu thấy khối đang ở y≈200 trong khi bảng vẽ xong sẽ đẩy nó
   xuống y≈460. Chênh 260px ấy làm biểu đồ tính ra cao gấp rưỡi chỗ thật
   sự có. Sửa: màn báo cáo gọi `SucKhoe.canhLai()` SAU khi vẽ bảng.
2. **Phép đo tự quy chiếu.** "Chỗ trống dưới khối" đo bằng
   `documentElement.scrollHeight − đáy khối`. Khi trang KHÔNG tràn màn hình
   thì `scrollHeight` bằng đúng chiều cao màn hình, nên khoảng trống do
   CHÍNH KHỐI để lại bị tính thành "chỗ của người khác": khối co lại →
   trang ngắn đi → phép đo vẫn thấy chừng ấy chỗ trống → khối lại co. Nó
   hội tụ về SÀN 200px và để lại 177px trắng ở đáy. Sửa: cộng
   `padding-bottom`/`margin-bottom` của khối và các tổ tiên theo CSS, vì
   đệm và lề không co giãn theo nội dung.

**`bin/chup-man.mjs` ra đời từ đây** — chạy màn báo cáo thật trong Chromium
với dữ liệu bịa, in bảng số đo và chụp ảnh. KHÔNG nằm trong `npm test` và
`playwright` KHÔNG phải dependency (repo cố ý 0 dependency, mà Cloudflare
chạy `npm test` mỗi lượt build). Cài tạm khi cần — cách dùng ghi ở đầu file.

Đo được sau khi sửa (màn 900px): bảng 163→383, khối 393→852, hai cột cùng
398px, trang cao đúng 900 — lọt trọn một màn. Màn 768 và 1440 cũng lọt.

**Các chỉnh hiển thị cùng lượt:** hai cột BẰNG NHAU (1fr:1fr, trước là
3fr:2fr — cột phải hẹp làm ô nhỏ co cụm); tiêu đề biểu đồ dời lên dải nút,
ngang hàng với [Ngày][Tháng][Quý]; bảng [Tổng hợp] GIẤU line không có đơn
nào, cùng luật và cùng công tắc "Hiện thêm N line chưa có đơn" với hàng
tab (giấu ở hàng tab mà vẫn để trong bảng là hai màn hình nói hai chuyện);
cụm ô nhỏ bỏ line không có số VÀ bỏ line gom "Khác" (một rổ nhiều tên rời
rạc thì đường xu hướng không nói lên gì, và bỏ ra thì số ô còn lại chẵn) —
bảng vẫn giữ "Khác" vì ở đó nó là một dòng tiền có thật; số cột lưới do JS
chọn theo bề rộng thật; hệ toạ độ ô nhỏ đặt bằng ĐÚNG số pixel của ô (giữ
bề rộng cố định 148 trong một ô 290px làm nét đậm gấp đôi và nhãn giá trị
to như tiêu đề); trục ngang ô nhỏ dừng ở ngày cuối CÓ SỐ của cả cụm thay
vì kéo hết tháng.

#### Lượt hiển thị thứ năm — hai tiêu đề về đúng cụm, ô nhỏ bỏ nhãn in sẵn (12/09/2026)

Chủ dự án duyệt bố cục ("rất đẹp") kèm ba việc còn phải chỉnh.

**1. Mỗi tiêu đề đứng trên đúng cụm mà nó gọi tên.** Dải điều khiển trước
đó là MỘT flex duy nhất, nên `margin-left: auto` đẩy tiêu đề của biểu đồ
TRÁI tới mép phải của cả dải — tức là nằm ngay trên cụm ô nhỏ, đọc ra
thành tiêu đề của cụm ấy. Sửa: dải chia `1fr 1fr` cùng khe hở 20px với
`.haiCotBieuDo`, nên hai dải xếp thẳng hàng; tiêu đề trái dồn về mép phải
của CỤM TRÁI, tiêu đề cụm ô nhỏ về mép phải của CỤM PHẢI.

**2. Tiêu đề "Xu hướng theo Line" dời hẳn ra khỏi cột phải** (nay ở
`#skTieuDeLuoi` trên dải điều khiển), nên dòng nó bỏ lại trong cột trả về
cho các ô: `.luoiXuHuong` bỏ `margin-top`, lưới bắt đầu ngay mép trên cột
— cùng đường ngang với biểu đồ trái. Đổi lại, tiêu đề không còn tự biến
mất theo cột nữa: MỌI lối ra của `veKhoiLuoiNho()` phải đi qua
`tieuDeLuoi()`, không thì tiêu đề của kỳ trước treo lại trên một cột đã
trống. Có bài kiểm ghim đúng ca ấy.

**3. Ô nhỏ bỏ nhãn số in sẵn, giá trị chuyển sang RÊ CHUỘT.** Nhãn cuối
đường là "value at the end" của dataviz skill — hợp lệ trên một biểu đồ
đứng một mình, nhưng sáu ô nằm sát nhau thì sáu con số rải rác đọc ra như
nhiễu, và con số cuối cũng không phải thứ người đọc cần từ một ô xu hướng
(hình dạng mới là). Ba điểm đáng ghi:

- `<title>` trên từng chấm cũng bỏ theo: để lại thì sau chừng một giây
  trình duyệt vẽ ô chữ hệ thống chồng lên ô chữ của mình.
- Bắt chuột bằng một tấm `<rect fill="transparent">` phủ TRỌN ô rồi tra
  điểm gần nhất theo trục ngang, KHÔNG bắt trên chấm: chấm của ô nhỏ chỉ
  1,4px, nhắm trúng nó gần như không thể. (`fill="none"` thì không nhận
  chuột — phải là `transparent`.)
- Đổi toạ độ màn hình sang toạ độ ô bằng ma trận của SVG
  (`getScreenCTM()`), không lấy tỉ lệ `clientX / bề rộng`: viewBox và
  khung chứa hiếm khi cùng tỉ lệ tới từng pixel, mà SVG mặc định giữ tỉ lệ
  (`meet`) nên có viền thừa ở một chiều — lấy tỉ lệ thẳng là lệch đúng
  bằng viền ấy, càng ra mép ô càng lệch.

Biểu đồ LỚN giữ nguyên `<title>` rê chuột của nó (ngày · doanh số · số
đơn) — chủ dự án khoanh đỏ đúng cụm ô nhỏ, và ở biểu đồ lớn con số đầy đủ
là thứ có ích chứ không phải nhiễu.

**`bin/chup-man.mjs` thêm hai phép soi** mà bộ kiểm DOM giả không làm
được: mỗi tiêu đề có nằm TRỌN trong cụm của nó không (lỗi số 1 ở trên sinh
ra chuỗi HTML vẫn "đúng", chỉ chỗ đứng là sai), và lượt rê chuột có thật
sự ra ô chữ + chấm nổi không (giá trị giờ CHỈ đến từ đó, hỏng là ô nhỏ
thành một đường không đọc được con số nào). Đo lại: 900px, 768px, 1440px
đều lọt một màn, hai cột cùng chiều cao, hai tiêu đề đúng cụm, rê chuột
ra số.

#### Câu hỏi còn mở của P6 — hàng nút tháng

Hai hàng nút tháng của app đọc **hai nguồn khác nhau**:

| | Nguồn | Có những tháng nào |
|---|---|---|
| Hàng tháng của màn báo cáo | `bc/dong` (dòng hàng) | chỉ từ **08/2026** |
| Dữ liệu biểu đồ | `bc/ky` (tổng theo ngày) | **20 tháng**, 01/2025 → nay |

Biểu đồ nay đi theo hàng nút của màn báo cáo, nên **lịch sử trước 08/2026
không có nút để bấm tới**. Hai đường ra, chủ dự án chưa chốt:

- **(a)** Mở rộng hàng nút để liệt kê mọi kỳ có trong `bc/ky`. Bấm vào
  03/2025 thì biểu đồ vẽ bình thường. NHƯNG bảng [Tổng hợp] của kỳ ấy
  đọc `bc/dong` (rỗng) nên mọi con số ra **0** — một lời nói dối, vì
  tháng đó có doanh số thật. Làm (a) thì phải kèm: kỳ không có dòng hàng
  thì **không vẽ bảng**, thay bằng một câu nói rõ "kỳ này chỉ có tổng
  theo ngày, xem biểu đồ bên dưới".
- **(b)** Giữ nguyên — biểu đồ chỉ xem được từ 08/2026.

#### Hai chốt của P5 không được mở lại ở P6

- **Biểu đồ vẫn vẽ bằng doanh số THUẦN**, không đổi nguồn số dù tab có
  "renew" hình thức (P5 chốt, lý do: tránh nhiều nguồn doanh số cùng
  một chart).
- **Ba đường ghi KPI (`/api/dat-kpi`, `/api/gia-dung`, `/api/nap-kpi`)
  chỉ cho vai `quantri`.**

#### Bạn nhìn thấy gì

Tối thiểu: tab [Tổng hợp] sắp theo doanh số thuần giảm dần, đủ 15 cột
đúng thứ tự trên, cột "Doanh số quy đổi" có highlight. Năm cột
Thưởng→Tổng lương có thể còn "—" nếu công thức chưa được cho ở lượt đầu
— đó là xếp chỗ hợp lệ, không phải thiếu sót. "Tỉ lệ tồn kho" và
"Vs. Tháng trước" phải có số THẬT (không phải "—" vĩnh viễn) vì chúng
không thuộc nhóm "chờ công thức sau" mà chủ dự án nêu — nghĩa là công
thức hai cột này phải hỏi và chốt NGAY ở lượt này (xem handoff mục 6).

Lượt 2 mở rộng thành 16 cột (thêm Ghi chú) và thay năm ô "—" bằng công
thức thật — xem "Công thức lương" ở trên.

**Hai lượt đã đủ điều kiện này** — trừ một chỗ cần biết trước khi mở:
"Tỉ lệ tồn kho" chỉ có số ở kỳ **từ 09/2026 trở đi**. Trước mốc đó không
có giá vốn nên không dòng nào biết nơi nhập, và ô hiện "—" kèm câu giải
thích. Đó là giới hạn dữ liệu Tracking, không phải cột chưa làm.

#### Ra khỏi phase khi

Mọi câu hỏi ở `docs/handoff/2026-09-12-P5-dong.md` mục 6 đã có câu trả
lời và đã áp dụng đúng ✅; năm cột lương đã có công thức và chạy thật ✅;
chủ dự án mở tab [Tổng hợp] thật, xác nhận đúng thứ tự Line/cột, đối
chiếu được ít nhất "Tỉ lệ tồn kho", "Vs. Tháng trước" và một dòng lương
khớp tay; tab Biểu đồ có đặc tả, chạy thật và được xác nhận.

**Còn đúng một việc: tab Biểu đồ** — và nó đang chờ chủ dự án cho đầu
bài, không phải chờ code.

---

### P7 — Lấy lại tên miền cho V2 *(chủ dự án thu hẹp phạm vi 12/09/2026)*

**Phạm vi CHÍNH THỨC, đúng hai việc** — chủ dự án chốt 12/09/2026 sau khi
đọc bản kiểm kê dữ liệu V1 ở cuối mục này:

1. Giữ tên miền `reports.tinphatcrm.com` cho V2.
2. Màn đăng nhập chỉ cần Firebase — **bỏ Cloudflare Access**.

Mọi việc khác của bản P7 cũ (di trú dữ liệu còn lại, đối chiếu chéo
PostgreSQL/JSONL, xoay `REPORT_API_KEY`, tắt Render/PostgreSQL/R2, chạy
song song một kỳ) **BỎ** theo chỉ thị của chủ dự án. Không mở lại chúng
mà không có chốt mới — bản kiểm kê cuối mục này là để sau này còn đọc
được lý do, không phải một danh sách việc treo.

#### Lượt 1 — mã và cấu hình: XONG (12/09/2026)

- `wrangler.toml`: khai `[[routes]]` cho `reports.tinphatcrm.com/*`, zone
  `tinphatcrm.com`. Khai **route** chứ không `custom_domain = true` có lý
  do — đọc chú thích tại chỗ trong file.
- `src/index.js`: `chuyenVeTenMienChinh()` là bước 0 của `xuLy` — host
  khác `CANONICAL_HOST` thì GET/HEAD ra **301** về địa chỉ thật (giữ path
  + query), method khác ra **421** (không chuyển hướng: 301 làm client đổi
  POST thành GET).
- `[vars]`: `CANONICAL_HOST = "reports.tinphatcrm.com"`,
  `ENFORCE_CANONICAL_HOST = "0"`.
- `kiem/dinh-tuyen.js` mục 8/9/10 (+54 bài, tổng **1859 đạt**): hành vi cờ
  tắt/bật, cờ chỉ bật bằng đúng chuỗi `"1"`, **hostname của route phải
  khớp đúng `CANONICAL_HOST`**, và — vì Access đã bỏ — mọi đường trong
  `API_ROUTES` bị gọi không kèm token phải ra 401.

Cờ **đang là `"0"` có chủ ý**. Bật sẵn `"1"` trước khi route thật sự chiếm
được host thì `*.workers.dev` chuyển hướng sang một tên miền còn đang trả
về V1 — tự đẩy mình ra khỏi bản V2 vừa deploy, và không còn địa chỉ nào để
vào mà sửa.

#### Lượt 2 — việc của chủ dự án, theo ĐÚNG thứ tự này

1. **Firebase Console → Authentication → Settings → Authorized domains →
   thêm `reports.tinphatcrm.com`.** Làm việc này TRƯỚC. Thiếu nó thì đăng
   nhập trên tên miền mới chết hẳn với `auth/unauthorized-domain` — và vì
   P7 bỏ Access, Firebase là lớp đăng nhập DUY NHẤT, tức app không còn
   đường vào nào cả.
2. Deploy Gateway. Route ở bước này là chính lượt chuyển tên miền: một
   Worker route chạy TRƯỚC origin, nên `reports.tinphatcrm.com` bắt đầu
   trả về V2 ngay, bản ghi DNS cũ trỏ Render nằm lại nhưng không còn ai đi
   tới. Lùi được bằng cách xoá route.
3. Mở `reports.tinphatcrm.com` bằng máy thật, đăng nhập, xem đúng V2.
4. Bỏ Cloudflare Access application của `reports.tinphatcrm.com`. **Giữ
   nguyên** policy Bypass path `api` của `price.tinphatcrm.com` — CRM dùng
   chung, không liên quan.
5. Sửa `ENFORCE_CANONICAL_HOST` thành `"1"` (một commit riêng, một dòng),
   deploy. Từ đây `*.workers.dev` chỉ còn một việc: chỉ sang địa chỉ thật.

**Một điều kiện phải giữ về sau:** đừng xoá route ở bước 2 khi Render của
V1 còn sống. V1 **không có đăng nhập nào cả** (audit F-04) và Access nay
đã bỏ, nên xoá route là để `reports.tinphatcrm.com` rơi về V1 mà không
lớp nào chặn. Hôm nay việc đó an toàn vì `render.yaml` của V1 đặt
`renderSubdomainPolicy: disabled` — `*.onrender.com` đã tắt, nên
`reports.tinphatcrm.com` là cửa duy nhất của V1 và route này lấy đúng cửa
đó: V1 thành **tối**, không thành công khai.

**Ra khỏi phase khi:** `reports.tinphatcrm.com` trả về V2, đăng nhập
Firebase chạy trên tên miền đó, Access đã bỏ, `ENFORCE_CANONICAL_HOST =
"1"`.

#### Kiểm kê dữ liệu V1 — đã soi 12/09/2026, chủ dự án chốt BỎ

Giữ lại đúng để sau này còn đọc được đã bỏ cái gì và vì sao bỏ được:

| Thứ ở V1 | Quy mô thật | Vì sao bỏ được |
|---|---|---|
| `data/chart_gapfill/daily_revenue.jsonl` | 579 ngày, 02/01/2025→31/08/2026 | V2 có số MỊN HƠN ở `bc/ky` (ngày × nhân viên), từ nguồn khác (sổ chi tiết bán hàng, không phải workbook kế toán) |
| `data/chart_gapfill/daily_orders.jsonl` | 579 ngày, 29.883 đơn | Cùng nguồn V2 đã nạp |
| `data/historical_confirmed/registry.jsonl` | **2 dòng** giá vốn xác nhận tay (BH62063 02/01/2026, BH62439 08/01/2026) | V2 chỉ có dòng hàng từ ~07/09/2026 — không có dòng nào để áp |
| `data/product_identity/mappings.jsonl` | **1 dòng** (`Máy Giặt LG T2109NT1G` → `T2109NT1G`) | Gán lại tay mất vài giây nếu `inv/map` Tracking chưa có |
| `data/confirmed_adjustments/…jsonl` | **0 byte** | Rỗng |
| `config/*.yaml` (8 file) | Luật nghiệp vụ V1 | V2 đã chốt lại theo cách riêng (KPI + hệ số nhập tay trên UI, `line.mjs`, `khop-ma.mjs`) |
| PostgreSQL (Render) | 21 bảng; 10 bảng là quyết định của NGƯỜI, không tái tạo được từ file | Chủ dự án chốt bỏ. Repo V1 **không có công cụ nào xuất mấy bảng đó ra file** — nếu về sau muốn cứu thì phải viết trước khi tắt PostgreSQL |
| R2 `reports-web-runs` | artifact theo `run_id` | Bản ghi lượt chạy, không phải nguồn số liệu |

Một lệch đã biết trước nếu sau này có ai đối chiếu: `daily_orders.jsonl`
xếp mỗi chứng từ vào **ngày nhỏ nhất**, còn V2 đếm `so_don` theo từng ô
`(kỳ, nhân viên, ngày)` — một chứng từ trải hai ngày hoặc hai người được
đếm hai lần, và V2 tự báo bằng `don-nhieu-ngay` / `don-nhieu-nhan-vien` /
`so-don-cong-doi`. Lệch giải thích được, **không được "sửa cho khớp"**.

Tắt Render / PostgreSQL / R2 và xoay `REPORT_API_KEY` nằm ngoài P7 theo
chốt này. `REPORT_API_KEY` hiện dùng chung: Worker `tracking` giữ giá trị
gốc, V2 đặt ở Secret của **Gateway** (`src/tracking.js` — Engine không
giữ khoá), V1 đặt ở env Render tên `TRACKING_REPORT_API_KEY`.

---

### P8 — Sản phẩm, thương hiệu, cơ cấu — TUỲ CHỌN, không cam kết

*(Dời số từ P6 cũ khi P6 được định nghĩa lại thành "Dựng lại tab Tổng
hợp + Biểu đồ", 12/09/2026 — nội dung dưới đây KHÔNG đổi.)*

Chủ dự án xác nhận KHÔNG cần chi tiết từng mặt hàng cho nhu cầu hiện tại.
Phase này ở lại roadmap chỉ để không mất bối cảnh kỹ thuật (nhãn thương
hiệu/nhóm hàng đọc từ Tracking, `GET /api/xuat/`, danh sách đóng 40
hãng) — KHÔNG làm trừ khi chủ dự án yêu cầu rõ. Không tính vào ước lượng
tổng của lộ trình.

**Nếu được yêu cầu, bạn sẽ thấy gì:** mặt hàng nào tạo doanh thu, hãng
nào tạo lợi nhuận.

---

## Cách một session mới bắt đầu

1. Đọc `CLAUDE.md` (luật gốc, kể cả mục "Quy trình Git").
2. Đọc file này, mục "Trạng thái hiện tại" — biết đang ở phase nào.
3. Làm đúng phase đó, không nhảy cóc.
4. Test xanh + tự deploy xác nhận được đúng điều "Bạn nhìn thấy gì" của
   phase → tạo PR, merge NGAY vào nhánh mặc định, không hỏi lại (xem
   `CLAUDE.md`).
5. Trước khi kết thúc phiên: cập nhật "Trạng thái hiện tại" + đổi ⬜ → ✅
   trong bảng. Chủ dự án review trên sản phẩm thật ở thời điểm của họ,
   không phải điều kiện để merge — phát hiện lỗi thì mở session mới yêu
   cầu repair đúng phase đó, không coi là mở lại từ đầu.
