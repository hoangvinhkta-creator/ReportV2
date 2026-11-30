/* PHƯƠNG ÁN BÁN — engine/src/ban-hang.mjs (chủ dự án duyệt 30/11/2026).
 *
 * Canh, xếp theo mức đắt nếu hỏng:
 *  A. CẮT LỖ GẮN SAI. Chỉ gợi ý cân nhắc bán theo thị trường khi thị trường
 *     THẤP HƠN giá tồn VÀ (tồn chậm hoặc giá đang trượt). Gắn nhầm cho hàng
 *     đang bán chạy là xui người ta bán lỗ thứ không cần bán lỗ.
 *  B. "GIÁ TỐT, CÂN NHẮC NHẬP" không có cầu. Giá rẻ mà không ai mua thì nhập
 *     về là chôn vốn — phải có số bán 60 ngày hoặc mùa vụ năm trước.
 *  C. TỐC ĐỘ BÁN sai cửa sổ (đếm cả dòng trả lại, chiết khấu).
 *  D. Gateway: đọc Tracking hỏng thì báo cáo vẫn ra, có `loi_ban_hang`.
 */
const path = require('path');
const { ok, xong, doc } = require('./khung');
const GOC = path.resolve(__dirname, '..');

(async () => {
  const B = await import('file://' + path.join(GOC, 'engine/src/ban-hang.mjs'));
  const dong = (ma, sl, them) => ({ ma_bang_gia: ma, so_luong: sl, tong_ban: sl * 10e6, loi_nhuan: sl * 5e5, ...(them || {}) });
  const bang = { ngay: [
    { ngay: '2026-10-15', don: [{ line: 'Nội thành', dong: [dong('CHAY', 3), dong('GIATOT', 2)] }] },
    { ngay: '2026-11-20', don: [{ line: 'Tân Á', dong: [dong('CHAY', 4), dong('CHAY', -1, { la_btl: true }), dong('X', 1, { la_chiet_khau: true })] }] },
  ] };
  const KD = {
    CHAM: { ten: 'Tủ đông', ton_sl: 10, gia_ton: 8e6, min_ncc: 7.5e6, min: 7.5e6 },          // không bán, thị trường dưới vốn 6,25%
    CHAY: { ten: 'Máy giặt', ton_sl: 3, gia_ton: 9e6, min_ncc: 8e6, min: 8e6 },             // bán chạy, thị trường dưới vốn — KHÔNG cắt lỗ
    LEN: { ten: 'Điều hoà', ton_sl: 2, gia_ton: 7e6, min_ncc: 7.4e6, min: 7.4e6, gia_chao: 7.2e6, co_b2b: true },
    GIATOT: { ten: 'Tivi', ton_sl: 0, min_ncc: 9e6, min: 9e6, gia_chao: 9.8e6, co_b2b: true },
    BIEN: { ten: 'Lò vi sóng', ton_sl: 1, gia_ton: 2e6, min_ncc: 2e6, min: 2e6, gia_chao: 2.05e6, co_b2b: true },
  };
  const LS = { LEN: [['2026-10-01', 7e6, null], ['2026-11-25', 7.4e6, null]],
    GIATOT: [['2026-09-01', 10e6, null], ['2026-10-01', 10.2e6, null], ['2026-11-20', 9e6, null]] };
  const r = B.phuongAnBan(KD, LS, [bang], [], '2026-11-29');
  const theo = Object.fromEntries(r.bang.map((o) => [o.ma, o]));

  console.log('\nA) Cắt lỗ chỉ khi thị trường dưới vốn VÀ (tồn chậm hoặc giá trượt)');
  ok('tồn 10, không bán 60 ngày → tồn chậm', theo.CHAM.tin_hieu.includes('ton-cham'), true);
  ok('…và thị trường dưới vốn → cân nhắc cắt lỗ', theo.CHAM.tin_hieu.includes('can-nhac-cat-lo'), true);
  ok('…lỗ nếu bán theo thị trường = tồn × (Min NCC − giá tồn)', theo.CHAM.lo_neu_ban_theo_thi_truong, -5e6);
  ok('mã bán chạy dù thị trường dưới vốn → KHÔNG gợi ý cắt lỗ', theo.CHAY.tin_hieu.includes('can-nhac-cat-lo'), false);

  console.log('\nB) Thị trường lên, giá chào lệch thị trường, giá tốt có cầu');
  ok('Min tăng 5,7% so 30 ngày trước → thị trường lên', theo.LEN.tin_hieu.includes('thi-truong-len'), true);
  ok('giá chào B2B thấp hơn Min NCC → đang để rơi lãi', theo.LEN.tin_hieu.includes('chao-thap-hon-thi-truong'), true);
  ok('giá chào cao hơn Min NCC → đang đắt hơn thị trường', theo.GIATOT.tin_hieu.includes('chao-cao-hon-thi-truong'), true);
  ok('chào cao hơn Min NCC 2,5% (biên bình thường) → KHÔNG gắn cờ', theo.BIEN.tin_hieu.includes('chao-cao-hon-thi-truong'), false);
  ok('Min thấp hơn trung vị lịch sử ≥5% + bán 2 chiếc/60 ngày → cân nhắc nhập', theo.GIATOT.tin_hieu.includes('gia-tot-can-nhac-nhap'), true);
  const khongCau = B.phuongAnBan({ G: { ...KD.GIATOT } }, { G: LS.GIATOT }, [], [], '2026-11-29');
  ok('giá tốt mà KHÔNG có cầu → không gợi ý nhập', (khongCau.bang[0] || { tin_hieu: [] }).tin_hieu.includes('gia-tot-can-nhac-nhap'), false);

  console.log('\nC) Tốc độ bán: 60 ngày, bỏ trả lại và chiết khấu');
  ok('CHẠY: 3 + 4 trong 60 ngày (dòng trả lại không trừ vào tốc độ bán)', theo.CHAY.ban_sl_60, 7);
  ok('30 ngày chỉ có 4', theo.CHAY.ban_sl_30, 4);
  ok('bán Nội thành tách riêng', theo.CHAY.ban_noi_thanh_60, 3);
  ok('tổng giá trị tồn', r.tong.gia_tri_ton, 10 * 8e6 + 3 * 9e6 + 2 * 7e6 + 2e6);
  let loi = null; try { B.phuongAnBan(null, {}, [], [], '2026-11-29'); } catch (e) { loi = e.message; }
  ok('thiếu dữ liệu kinh doanh → NỔ, không trả rỗng', /thiếu/.test(loi || ''), true);

  console.log('\nD) Gateway: Tracking hỏng thì báo cáo vẫn ra, nói lý do');
  const GW = doc('src/index.js'), TR = doc('src/tracking.js');
  ok('có loi_ban_hang trả về', /loi_ban_hang/.test(GW), true);
  ok('quy đổi nghìn → đồng ở MỘT chỗ', /const nghinRaDong/.test(TR), true);
  ok('danh sách trắng khi đọc kinh_doanh', /export async function docKinhDoanh[\s\S]{0,900}ra\[k\] = \{/.test(TR), true);
  xong();
})().catch((e) => { console.error('BÀI KIỂM CHẾT:', e); process.exit(1); });
