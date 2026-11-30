/* BÁO CÁO PHÂN TÍCH 10h — engine/src/phan-tich.mjs (chủ dự án chốt 28/11/2026).
 *
 * Bộ này canh, xếp theo mức đắt nếu hỏng:
 *
 *  A. CỜ TỈ SUẤT SAI NGƯỠNG. Ngưỡng là 1,3 × hệ số quy đổi của CHÍNH dòng ấy
 *     — gia dụng Nội thành 8%, không phải 2%. So nhầm hệ số là gắn cờ cả
 *     ngành gia dụng, hoặc bỏ lọt một giá nhập gõ nhầm đơn vị.
 *  B. DÒNG ÂM LẪN LOẠI. Hàng trả lại và quà 0đ âm là chủ ý; bán dưới giá nhập
 *     mới đáng soi. Chiết khấu gộp không phải mã hàng — đứng riêng.
 *  C. "NGÀY XÉT" LÀ HÔM NAY. Sổ lúc 9h có vài đơn sáng nay; so một buổi sáng
 *     với cả ngày là kết luận "tụt 90%" sai.
 *  D. RÒ DỮ LIỆU KHÁCH. JSON này đi sang AI viết nhận xét.
 *  E. GATEWAY GHI Ở ĐƯỜNG ĐỌC, hay nhánh nhận xét nằm ngoài rules đã publish.
 */
const path = require('path');
const { ok, xong, doc } = require('./khung');
const GOC = path.resolve(__dirname, '..');

(async () => {
  const P = await import('file://' + path.join(GOC, 'engine/src/phan-tich.mjs'));

  const dong = (ten, them) => ({
    khoa: 'k|' + ten, ma_san_pham: ten, so_luong: 1, gia_ban: 10000000, tong_ban: 10000000,
    gia_nhap: 9000000, loi_nhuan: 1000000, doanh_so_quy_doi: null, he_so_pt: 5.5, la_gia_dung: false,
    la_chiet_khau: false, la_phu_phi_co_dinh: null, ma_bang_gia: ten.toUpperCase(), ma_hien: ten.toUpperCase(),
    hang: 'LG', nganh_hang: 'Máy giặt', ...(them || {}),
  });
  const KHACH = { ten_khach: 'Chị Bí Mật', dien_thoai: '0900000001', dia_chi: '1 Phố Kín' };
  const bang = {
    tom_tat_gia: { chua_co_gia: 3, theo_ly_do: { 'chua-co-ma': 3 } },
    tom_tat_kpi: {
      tien_do_pt: 50,
      tong: { doanh_so: 100, so_don: 4, loi_nhuan: 5, ty_suat_loi_nhuan_pt: 5, doanh_so_quy_doi: 60, kpi: 200, dat_pt: 30 },
      line: {
        'Nội thành': { doanh_so: 60, so_don: 2, loi_nhuan: 2, doanh_so_quy_doi: 40, kpi: 100, dat_pt: 40 },
        'Tín Phát': { doanh_so: 40, so_don: 2, loi_nhuan: 3, doanh_so_quy_doi: 20, kpi: 30, dat_pt: 66.67 },
      },
      vs_line: { 'Nội thành': { vs_thang_truoc_mtd_pt: -7.5 } },
    },
    ngay: [
      { ngay: '2026-11-26', doanh_so: 100, loi_nhuan: 5, so_don: 2, don: [
        { so_ct: 'BH1', line: 'Nội thành', nhan_vien: 'An', ...KHACH, tong_ban: 30000000, loi_nhuan: 1200000, dong: [
          dong('NT 3%', { he_so_pt: 2, tong_ban: 200000000, loi_nhuan: 6000000 }),
          dong('NT 3% nhỏ', { he_so_pt: 2, tong_ban: 10000000, loi_nhuan: 300000 }),
          dong('NT 2,5%', { he_so_pt: 2, tong_ban: 10000000, loi_nhuan: 250000 }),
          dong('GD 9%', { he_so_pt: 8, la_gia_dung: true, tong_ban: 10000000, loi_nhuan: 900000 }),
        ] },
        { so_ct: 'BH2', line: 'Tín Phát', nhan_vien: 'Bình', ...KHACH, tong_ban: 9000000, loi_nhuan: 500000, dong: [
          dong('TP 10%', { he_so_pt: 7.5, tong_ban: 200000000, loi_nhuan: 20000000 }),
          dong('Chiết khấu', { la_chiet_khau: true, tong_ban: -1000000, loi_nhuan: -500000, ma_bang_gia: null, ma_hien: null }),
        ] },
      ] },
      { ngay: '2026-11-27', doanh_so: 200, loi_nhuan: 2, so_don: 3, don: [
        { so_ct: 'BH3', line: 'Tân Á', nhan_vien: 'Chi', ...KHACH, dong: [
          dong('TA 8%', { tong_ban: 100000000, loi_nhuan: 8000000 }),
          dong('TA 7%', { tong_ban: 10000000, loi_nhuan: 700000 }),
          dong('Bán lỗ', { tong_ban: 5000000, gia_ban: 5000000, gia_nhap: 5600000, loi_nhuan: -600000 }),
          dong('Quà 0đ', { tong_ban: 0, gia_ban: 0, gia_nhap: 300000, loi_nhuan: -300000, la_dong_0d: true }),
          dong('Trả lại', { la_btl: true, tong_ban: -8000000, gia_ban: 8000000, loi_nhuan: -900000, so_luong: -1 }),
          dong('Phí lắp', { la_phu_phi_co_dinh: 'Phí lắp', loi_nhuan: 0 }),
        ] },
      ] },
      /* Sổ lúc 9h đã có một đơn sáng nay — không được thành "ngày xét". */
      { ngay: '2026-11-28', doanh_so: 5, loi_nhuan: 0, so_don: 1, don: [
        { so_ct: 'BH4', line: 'Tân Á', nhan_vien: 'Chi', ...KHACH, dong: [dong('Sáng nay', { tong_ban: 5, loi_nhuan: 0 })] },
      ] },
    ],
  };
  const kq = P.phanTich(JSON.parse(JSON.stringify(bang)),
    { ky: '2026-11', hom_nay: '2026-11-28', cho_duyet: { tong: 7, gia_nhap: 4 } });

  console.log('\nA) Tỉ suất cao bất thường = ≥ 1,3 × hệ số của CHÍNH dòng ấy');
  {
    const ten = kq.co.ty_suat_cao.map((x) => x.ten).sort();
    ok('ngưỡng chủ dự án chốt', P.BOI_TY_SUAT_CAO, 1.3);
    ok('3% ở Nội thành (hệ số 2%) → cờ', ten.includes('NT 3%'), true);
    ok('2,5% ở Nội thành (dưới 2,6%) → KHÔNG cờ', ten.includes('NT 2,5%'), false);
    ok('gia dụng Nội thành 9% so với 8% (dưới 10,4%) → KHÔNG cờ', ten.includes('GD 9%'), false);
    ok('10% ở Tín Phát (hệ số 7,5%) → cờ', ten.includes('TP 10%'), true);
    ok('8% ở line khác (hệ số 5,5%) → cờ', ten.includes('TA 8%'), true);
    ok('7% ở line khác (dưới 7,15%) → KHÔNG cờ', ten.includes('TA 7%'), false);
    const nt = kq.co.ty_suat_cao.find((x) => x.ten === 'NT 3%');
    ok('…kèm ngưỡng và tỉ suất', [nt.ty_suat_pt, nt.nguong_pt], [3, 2.6]);
    ok('…lãi vượt = lợi nhuận − doanh số × hệ số', nt.lai_vuot, 2000000);
    ok('vượt tỉ suất nhưng lãi vượt chỉ 100 nghìn → KHÔNG cờ (chốt 30/11/2026)', ten.includes('NT 3% nhỏ'), false);
    ok('xếp theo lãi vượt, lớn trước', kq.co.ty_suat_cao[0].ten, 'TP 10%');
    const tp = kq.co.ty_suat_cao.find((x) => x.ten === 'TP 10%');
    ok('đơn có chiết khấu gộp → kèm cờ và tỉ suất cả đơn', [tp.don_co_chiet_khau, tp.ty_suat_don_pt], [true, 5.56]);
    ok('dòng trả lại không bao giờ bị gắn cờ lãi dày', ten.includes('Trả lại'), false);
  }

  console.log('\nA2) Shopee: chỉ gắn cờ khi tỉ suất VƯỢT 20% (chốt 29/11/2026)');
  {
    const sp = (ten, them) => dong(ten, { he_so_pt: 7.5, ...them });
    const b = { tom_tat_kpi: {}, ngay: [{ ngay: '2026-11-20', don: [{ so_ct: 'SP1', line: 'Shopee', nhan_vien: 'D', dong: [
      sp('SP 15%', { khoa: 'k1', tong_ban: 4000000, loi_nhuan: 600000 }),
      sp('SP 25%', { khoa: 'k2', tong_ban: 20000000, loi_nhuan: 5000000 }),
      sp('SP lãi 1,6tr', { khoa: 'k3', tong_ban: 20000000, loi_nhuan: 1600000 }),
      sp('SP 30%', { khoa: 'k5', tong_ban: 10000000, loi_nhuan: 3000000 }),
      sp('SP âm', { khoa: 'k4', tong_ban: 1000000, loi_nhuan: -100000 }),
    ] }] }] };
    const r = P.phanTich(JSON.parse(JSON.stringify(b)), {});
    const ten = r.co.ty_suat_cao.map((x) => x.ten).sort();
    ok('15% (trên 9,75% nhưng dưới 20%) → KHÔNG cờ', ten.includes('SP 15%'), false);
    ok('25% → cờ', ten.includes('SP 25%'), true);
    ok('8% dù lãi dòng 1,6 triệu → KHÔNG cờ', ten.includes('SP lãi 1,6tr'), false);

    console.log('\nA3) "Đã kiểm tra": ẩn khi hai con số còn nguyên, đổi thì hiện lại');
    const dk = { k2: { gia_nhap: 9000000, tong_ban: 20000000 }, k4: { gia_nhap: 9000000, tong_ban: 1000000 },
      k5: { gia_nhap: 8000000, tong_ban: 1000000 } };
    const r2 = P.phanTich(JSON.parse(JSON.stringify(b)), { da_kiem: dk });
    const ten2 = r2.co.ty_suat_cao.map((x) => x.ten);
    ok('đã kiểm, số y nguyên → ẩn', ten2.includes('SP 25%'), false);
    ok('đã kiểm nhưng giá nhập đã đổi → hiện lại', ten2.includes('SP 30%'), true);
    ok('dòng âm đã kiểm → ẩn', r2.co.dong_am.length, 0);
    ok('đếm số dòng đang ẩn', r2.da_an, { dong_am: 1, ty_suat_cao: 1 });
    ok('dòng gắn cờ mang khoá dòng để bấm', r.co.ty_suat_cao.every((x) => x.khoa), true);
  }

  console.log('\nB) Dòng làm quy đổi âm: ba loại, chiết khấu đứng riêng');
  {
    const loai = Object.fromEntries(kq.co.dong_am.map((x) => [x.ten, x.loai]));
    ok('bán dưới giá nhập → "ban-lo"', loai['Bán lỗ'], 'ban-lo');
    ok('quà 0đ → "qua-tang-0d"', loai['Quà 0đ'], 'qua-tang-0d');
    /* Chốt 29/11/2026: hàng trả lại là bù trừ đơn gốc, không phải doanh số âm. */
    ok('hàng trả lại KHÔNG vào danh sách âm', 'Trả lại' in loai, false);
    ok('…chỉ đếm riêng', kq.co.tra_lai, { so_dong: 1, loi_nhuan: -900000 });
    ok('chiết khấu gộp KHÔNG nằm trong danh sách mã', 'Chiết khấu' in loai, false);
    ok('…mà đứng riêng một dòng tổng', kq.co.chiet_khau, { so_dong: 1, tien: -1000000 });
    ok('xếp âm nhiều nhất trước', kq.co.dong_am[0].ten, 'Bán lỗ');
    ok('tổng theo loại', kq.co.dong_am_tong.theo_loai['ban-lo'], { so_dong: 1, loi_nhuan: -600000 });
    ok('tổng', [kq.co.dong_am_tong.so_dong, kq.co.dong_am_tong.loi_nhuan], [2, -900000]);
  }

  console.log('\nC) "Ngày xét" là ngày có đơn gần nhất TRƯỚC hôm nay');
  {
    ok('không lấy buổi sáng hôm nay', kq.ngay_xet.ngay, '2026-11-27');
    ok('so với trung bình các ngày trước', [kq.ngay_xet.doanh_so_tb_ngay_truoc, kq.ngay_xet.vs_tb_pt], [100, 100]);
    ok('theo ngày vẫn đủ cả hôm nay', kq.theo_ngay.length, 3);
  }

  console.log('\nD) Line: lấy từ bản kê KPI, dự phóng theo tiến độ tháng');
  {
    const nt = kq.theo_line.find((x) => x.line === 'Nội thành');
    ok('dự phóng quy đổi = quy đổi ÷ tiến độ', nt.du_phong_quy_doi, 80);
    ok('dự phóng đạt KPI', nt.du_phong_dat_pt, 80);
    ok('đạt 40% khi tháng đã qua 50% → chậm tiến độ', nt.cham_tien_do, true);
    ok('Tín Phát đạt 66,67% → không chậm', kq.theo_line.find((x) => x.line === 'Tín Phát').cham_tien_do, false);
    ok('hệ số của line lấy từ dòng KHÔNG phải gia dụng', nt.he_so_pt, 2);
    ok('so cùng kỳ tháng trước', nt.vs_thang_truoc_mtd_pt, -7.5);
    ok('tổng: dự phóng', [kq.tong.du_phong_quy_doi, kq.tong.du_phong_dat_pt], [120, 60]);
    const thang = P.phanTich({ ngay: [], tom_tat_kpi: { tien_do_pt: 100, tong: { doanh_so_quy_doi: 10, kpi: 20 } } }, {});
    ok('tháng đã hết → không dự phóng', thang.tong.du_phong_quy_doi, null);
  }

  console.log('\nE) Nhân viên, ngành, việc còn chờ');
  {
    const chi = kq.theo_nhan_vien.find((x) => x.nhan_vien === 'Chi');
    ok('nhân viên đếm dòng âm và dòng lãi dày', [chi.dong_am, chi.dong_ty_suat_cao], [2, 1]);
    ok('doanh số nhân viên gồm cả chiết khấu (doanh số thuần)',
       kq.theo_nhan_vien.find((x) => x.nhan_vien === 'Bình').doanh_so, 199000000);
    ok('bộ đếm Chờ duyệt đi kèm nguyên vẹn', kq.cho_duyet, { tong: 7, gia_nhap: 4 });
    ok('dòng còn thiếu giá', kq.chua_co_gia.so_dong, 3);
    ok('ngành: chiết khấu và phụ phí không phải mặt hàng',
       kq.theo_nganh.reduce((s, x) => s + x.so_luong, 0), 9);
  }

  console.log('\nE2) Kỳ báo cáo (CN: tuần; T3/T5: từ lần báo cáo trước) — vắt được qua hai tháng');
  {
    const thangTruoc = { ngay: [{ ngay: '2026-10-31', don: [{ so_ct: 'X', line: 'Tân Á', nhan_vien: 'Chi',
      dong: [dong('Cũ', { tong_ban: 1000000, loi_nhuan: 100000, doanh_so_quy_doi: 2000000 })] }] },
      { ngay: '2026-10-20', don: [{ so_ct: 'Y', line: 'Tân Á', nhan_vien: 'Chi', dong: [dong('Ngoài kỳ', { tong_ban: 7 })] }] }] };
    const r = P.phanTich(JSON.parse(JSON.stringify(bang)),
      { tu: '2026-10-31', den: '2026-11-26', bang_them: [thangTruoc] });
    const k = r.ky_bao_cao;
    ok('đúng khoảng ngày', [k.tu, k.den, k.so_ngay], ['2026-10-31', '2026-11-26', 27]);
    ok('chỉ cộng ngày trong kỳ (31/10 + 26/11)', k.so_ngay_co_don, 2);
    ok('doanh số kỳ', k.tong.doanh_so, 1000000 + 230000000 + 199000000);
    ok('không có tu/den → không có kỳ', kq.ky_bao_cao, null);

    /* Chốt 30/11/2026: báo cáo mới nối với kỳ trước. */
    const r2 = P.phanTich(JSON.parse(JSON.stringify(bang)),
      { tu: '2026-11-27', den: '2026-11-27', tu_truoc: '2026-11-26', den_truoc: '2026-11-26' });
    const k2 = r2.ky_bao_cao;
    ok('kỳ trước tính bằng cùng phép cộng', k2.ky_truoc.tong.doanh_so, 429000000);
    ok('so với kỳ trước (%)', k2.so_voi_truoc.doanh_so_pt, Math.round((k2.tong.doanh_so - 429000000) * 10000 / 429000000) / 100);
    ok('line mang doanh số kỳ trước (line không bán kỳ trước → null)',
       k2.theo_line.find((x) => x.line === 'Tân Á').doanh_so_truoc, null);
    ok('nhân viên × ngành có trong kỳ', k2.nhan_vien_nganh.some((x) => x.nhan_vien === 'Chi' && x.nganh === 'Máy giặt'), true);
    const mh = r2.mat_hang_top.find((x) => x.ten === 'TA 8%');
    ok('mặt hàng có giá bán / giá nhập bình quân', [mh.gia_ban_tb, mh.gia_nhap_tb], [100000000, 92000000]);
    const mv = P.phanTich(JSON.parse(JSON.stringify(bang)), { bang_mua_vu: [{ ky: '2025-11', vai: 'cung-thang-nam-truoc', bang: JSON.parse(JSON.stringify(bang)) }] }).mua_vu;
    ok('mùa vụ: tháng năm trước theo ngành', [mv[0].ky, mv[0].theo_nganh[0].nganh], ['2025-11', 'Máy giặt']);
    const nt = P.phanTich(JSON.parse(JSON.stringify(bang)), { tu: '2026-11-26', den: '2026-11-27',
      bang_mua_vu: [{ ky: '2025-11', vai: 'cung-thang-nam-truoc', bang: { ngay: [{ ngay: '2025-11-26', don: [{ so_ct: 'A', line: 'Tân Á', nhan_vien: 'X', dong: [dong('Q', { tong_ban: 50000000 })] }] }] } }] }).ky_bao_cao;
    ok('cùng kỳ năm trước: đúng ngày lùi 1 năm', [nt.ky_nam_truoc.tu, nt.ky_nam_truoc.tong.doanh_so], ['2025-11-26', 50000000]);
    ok('…và % so với năm trước', nt.so_voi_nam_truoc.doanh_so_pt, Math.round((nt.tong.doanh_so - 50000000) * 10000 / 50000000) / 100);
    ok('không có mùa vụ → null', P.phanTich(JSON.parse(JSON.stringify(bang)), {}).mua_vu, null);
    ok('không truyền kỳ trước → ky_truoc null', P.phanTich(JSON.parse(JSON.stringify(bang)), { tu: '2026-11-27', den: '2026-11-27' }).ky_bao_cao.ky_truoc, null);
  }

  console.log('\nF) Không rò dữ liệu khách — JSON này đi sang AI');
  {
    const s = JSON.stringify(kq);
    ok('không tên khách', s.includes('Bí Mật'), false);
    ok('không SĐT', s.includes('0900000001'), false);
    ok('không địa chỉ', s.includes('Phố Kín'), false);
    let loi = null;
    try { P.phanTich(null, {}); } catch (e) { loi = e.message; }
    ok('thiếu bảng thì NỔ, không trả báo cáo rỗng', /thiếu bảng/.test(loi || ''), true);
  }

  console.log('\nG) Gateway, Engine, KPI nối đúng');
  {
    const GW = doc('src/index.js'), ENG = doc('engine/src/index.js'), KPI = doc('engine/src/kpi.mjs');
    ok('có GET /api/phan-tich', /\["GET \/api\/phan-tich", layPhanTich\]/.test(GW), true);
    ok('có POST /api/phan-tich/nhan-xet', /\["POST \/api\/phan-tich\/nhan-xet", datNhanXet\]/.test(GW), true);
    const doc1 = GW.slice(GW.indexOf('const layPhanTich'), GW.indexOf('const datDaKiem'));
    ok('layPhanTich KHÔNG ghi gì', /ghiDb|vaDb|xoaDb/.test(doc1), false);
    ok('dùng ĐÚNG bộ đếm của màn Chờ duyệt', /tinhChoDuyet\(env, ky, rid\)/.test(doc1), true);
    ok('Engine cũ chưa có cửa → mã lỗi riêng (bẫy số 4)', /engine-chua-co-phan-tich/.test(doc1), true);
    ok('ghi nhận xét CHỈ Quản trị', /const datNhanXet = boc\("quantri"/.test(GW), true);
    ok('nhận xét nằm dưới bc/quyetdinh (rules đã live)', /const DUONG_NHAN_XET = "bc\/quyetdinh\/phan-tich"/.test(GW), true);
    ok('mùa vụ dựng hỏng thì báo ra, không im lặng', /loi_mua_vu/.test(GW), true);
    ok('có GET lịch sử báo cáo', /\["GET \/api\/phan-tich\/lich-su", layLichSuPhanTich\]/.test(GW), true);
    ok('có GET một báo cáo cũ', /\["GET \/api\/phan-tich\/bao-cao", layMotBaoCao\]/.test(GW), true);
    ok('nhận xét khoá theo ngày + loại (không đè nhau)', /const khoa = ngay \+ \(loai \? "_" \+ loai : ""\)/.test(GW), true);
    ok('có POST /api/phan-tich/da-kiem', /\["POST \/api\/phan-tich\/da-kiem", datDaKiem\]/.test(GW), true);
    ok('đọc dấu đã kiểm hỏng thì NỔ, không hiện lại im lặng', /khong-doc-duoc-da-kiem/.test(GW), true);
    ok('Engine mở cửa phanTich', /async phanTich\(/.test(ENG), true);
    ok('kpi.mjs ghi hệ số đã áp lên dòng', /d\.he_so_pt = /.test(KPI), true);
  }

  console.log('\nH) Màn hình: nhận xét AI hiện bằng textContent, không bao giờ như HTML');
  {
    const JS = doc('public/phan-tich.js');
    ok('không innerHTML với nội dung nhận xét', /innerHTML\s*=\s*[^;]*noi_dung/.test(JS), false);
    ok('có vẽ khối nhận xét', /noi_dung/.test(JS), true);
  }

  xong();
})().catch((e) => { console.error('BÀI KIỂM CHẾT:', e); process.exit(1); });
