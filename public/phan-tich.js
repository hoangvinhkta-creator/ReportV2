/* MÀN PHÂN TÍCH DOANH SỐ — chủ dự án chốt 28/11/2026.
 *
 * Mở thẳng bằng `https://reports.tinphatcrm.com/#phan-tich` — đúng đường hộp
 * thoại 10h00 trên máy Mac mở ra — hoặc bằng nút "Phân tích" trên đầu trang.
 *
 * TOÀN BỘ những gì file này làm: GET /api/phan-tich rồi VẼ. Không một phép
 * cộng tiền, không một luật gắn cờ nào ở đây (LUẬT SỐ 1): dòng nào âm, dòng
 * nào lãi dày bất thường, dự phóng cuối tháng — tất cả do Engine trả về
 * (`engine/src/phan-tich.mjs`). Phép chia 1.000 để hiện theo nghìn đồng và độ
 * dài thanh theo ngày là ĐỊNH DẠNG, không phải nghiệp vụ.
 *
 * Lời nhận xét do Claude Code viết trên máy Mac: hiện bằng textContent, không
 * bao giờ như HTML — đó là văn bản do máy sinh ra, không phải mã của trang.
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  function el(the, lop, chu) {
    const e = document.createElement(the);
    if (lop) e.className = lop;
    if (chu !== undefined && chu !== null) e.textContent = String(chu);
    return e;
  }
  const nghin = (v) => (v === null || v === undefined ? "—"
    : Math.round(Number(v) / 1000).toLocaleString("vi-VN"));
  const pt = (v) => (v === null || v === undefined ? "—"
    : Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + "%");
  const vs = (v) => (v === null || v === undefined ? "—" : (v > 0 ? "+" : "") + pt(v));
  const ngayVN = (d) => { const m = String(d || "").match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? m[2] + "/" + m[1] : String(d || ""); };

  async function goi(duong) {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error("Chưa đăng nhập.");
    const token = await user.getIdToken();
    const r = await fetch(duong, { cache: "no-store", headers: { Authorization: "Bearer " + token } });
    const kq = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((kq.loi || ("HTTP " + r.status)) + (kq.rid ? " (mã: " + kq.rid + ")" : ""));
    return kq;
  }

  let kyDangXem = null;

  /* Ô "Đã kiểm tra" (29/11/2026): gửi khoá dòng + hai con số đang thấy;
     Engine quyết dòng nào ẩn ở các lượt sau. */
  function nutDaKiem(r) {
    const nhan = el("label");
    const o = el("input");
    o.type = "checkbox";
    o.title = "Đã kiểm tra: ẩn dòng này khỏi các báo cáo sau (hiện lại nếu giá nhập hoặc doanh số của dòng đổi). Bỏ tích để hiện lại.";
    const chu = el("span", null, "Đã xem");
    nhan.appendChild(o); nhan.appendChild(chu);
    o.addEventListener("change", async () => {
      const bat = o.checked;
      o.disabled = true;
      try {
        const user = firebase.auth().currentUser;
        const token = await user.getIdToken();
        const res = await fetch("/api/phan-tich/da-kiem", { method: "POST", cache: "no-store",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify(bat ? { ky: kyDangXem, khoa: r.khoa, gia_nhap: r.gia_nhap, tong_ban: r.tong_ban }
            : { ky: kyDangXem, khoa: r.khoa, bo: true }) });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const tr = o.closest("tr");
        if (tr) tr.classList.toggle("daKiem", bat);
        chu.textContent = "Đã xem";
      } catch (e) {
        o.checked = !bat;
        chu.textContent = "Lỗi, thử lại";
      } finally {
        o.disabled = false;
      }
    });
    return nhan;
  }


  /* ---------- mảnh vẽ ---------- */

  function khoi(cha, tieuDe, ghiChu) {
    const k = el("div", "khoiKq");
    k.appendChild(el("h3", null, tieuDe));
    if (ghiChu) k.appendChild(el("p", "viDu", ghiChu));
    cha.appendChild(k);
    return k;
  }

  /** Bảng nhỏ: `cot` = [[tiêu đề, hàm lấy ô, số?]]. `lop(r)` tô cả hàng. */
  function bang(cha, cot, ds, lop) {
    const cuon = el("div", "cuonNgang");
    const t = el("table", "bangNho");
    const tr = el("tr");
    const lopO = (so) => (so === "kiem" ? "oKiem" : so ? "oSo" : null);
    for (const [ten, , so] of cot) tr.appendChild(el("th", lopO(so), ten));
    const th = el("thead"); th.appendChild(tr); t.appendChild(th);
    const tb = el("tbody");
    for (const r of ds) {
      const h = el("tr", lop ? lop(r) : null);
      for (const [, lay, so] of cot) {
        const v = lay(r);
        const td = el("td", lopO(so), v instanceof Node ? null : v);
        if (v instanceof Node) td.appendChild(v);
        h.appendChild(td);
      }
      tb.appendChild(h);
    }
    if (!ds.length) {
      const h = el("tr"); const o = el("td", "viDu", "Không có dòng nào. ✓"); o.colSpan = cot.length;
      h.appendChild(o); tb.appendChild(h);
    }
    t.appendChild(tb); cuon.appendChild(t); cha.appendChild(cuon);
  }

  function the(cha, nhan, giaTri, phu, lop) {
    const o = el("div", "thePt" + (lop ? " " + lop : ""));
    o.appendChild(el("div", "viDu", nhan));
    o.appendChild(el("div", "soPt", giaTri));
    if (phu) o.appendChild(el("div", "viDu", phu));
    cha.appendChild(o);
  }

  /* Cột ô tích đứng ĐẦU hàng (29/11/2026): người đọc từ trái sang, tích ngay
     chỗ mắt đang nhìn, không phải kéo ngang tìm nút cuối bảng. */
  const COT_KIEM = ["Đã xem", (r) => (r.khoa ? nutDaKiem(r) : ""), "kiem"];
  /* "sửa tay" KHÔNG ghi nhãn (chủ dự án 29/11/2026) — các nguồn khác giữ. */
  const NGUON = { "misa-mua": "giá mua MISA", "ton-kho": "tồn kho", "tracking": "bảng giá" };
  const LOAI = { "ban-lo": "Bán dưới giá nhập", "qua-tang-0d": "Quà tặng 0đ", "tra-lai": "Hàng trả lại" };
  const giaNhap = (r) => nghin(r.gia_nhap) + (NGUON[r.nguon_gia] ? " (" + NGUON[r.nguon_gia] + ")" : "");
  const ai = (r) => [r.line, r.nhan_vien].filter(Boolean).join(" · ");
  const hang = (r) => r.ten + (r.ma ? " — " + r.ma : "");

  /** Nhận xét AI: văn bản thuần. "#" → tiêu đề nhỏ, "- " → gạch đầu dòng. */
  function veNhanXet(cha, nx) {
    const k = khoi(cha, "Nhận xét", ({ "claude-code": "Claude Code", "claude-api": "Claude Opus 5.5 (API)", "claude-api-ant": "Claude Opus 5.5 (API)" }[nx.may] || "Máy")
      + " viết lúc " + (nx.luc ? new Date(nx.luc).toLocaleString("vi-VN") : ngayVN(nx.ngay))
      + " từ đúng số liệu bên dưới. Đọc để gợi ý, số liệu mới là gốc.");
    let ds = null;
    for (const dongChu of String(nx.noi_dung || "").split(/\r?\n/)) {
      const s = dongChu.replace(/\*\*/g, "").trimEnd();
      if (!s.trim()) { ds = null; continue; }
      const m = s.match(/^\s*#{1,6}\s+(.*)$/);
      if (m) { k.appendChild(el("h4", "tieuDeNx", m[1])); ds = null; continue; }
      const g = s.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (g) {
        if (!ds) { ds = el("ul", "dsNx"); k.appendChild(ds); }
        ds.appendChild(el("li", null, g[1]));
        continue;
      }
      ds = null;
      k.appendChild(el("p", "doanNx", s));
    }
  }

  const TEN_LOAI = { tuan: "Báo cáo tuần", "dinh-ky": "Báo cáo định kỳ", thang: "Báo cáo tháng" };

  /** Khối "Kỳ báo cáo" kèm so với KỲ TRƯỚC (30/11/2026) — dùng cho cả báo cáo
   *  đang xem lẫn báo cáo cũ mở lại từ lịch sử (số chụp lúc làm báo cáo). */
  function veKyBaoCao(o, kb) {
    const sv = kb.so_voi_truoc, kt = kb.ky_truoc;
    const kK = khoi(o, "Kỳ báo cáo " + ngayVN(kb.tu) + " – " + ngayVN(kb.den) + " (" + kb.so_ngay + " ngày, nghìn đ)",
      kt ? "So với kỳ trước " + ngayVN(kt.tu) + " – " + ngayVN(kt.den) + " (" + kt.so_ngay + " ngày)." : null);
    const h = el("div", "hangThe");
    the(h, "Doanh số", nghin(kb.tong.doanh_so), kb.tong.so_don + " đơn · TB " + nghin(kb.tong.doanh_so_tb_ngay) + "/ngày"
      + (sv ? " · kỳ trước " + nghin(kt.tong.doanh_so) + " (" + vs(sv.doanh_so_pt) + ")" : ""));
    the(h, "Lợi nhuận", nghin(kb.tong.loi_nhuan), "tỉ suất " + pt(kb.tong.ty_suat_pt)
      + (sv ? " · kỳ trước " + nghin(kt.tong.loi_nhuan) + " (" + vs(sv.loi_nhuan_pt) + "), tỉ suất " + pt(sv.ty_suat_truoc_pt) : "")
      + (kb.tong.dong_thieu_ln ? " · " + kb.tong.dong_thieu_ln + " dòng thiếu giá" : ""));
    the(h, "Quy đổi", nghin(kb.tong.quy_doi), sv ? "kỳ trước " + nghin(kt.tong.quy_doi) + " (" + vs(sv.quy_doi_pt) + ")" : "");
    if (kb.ky_nam_truoc) the(h, "Cùng kỳ năm trước", nghin(kb.ky_nam_truoc.tong.doanh_so),
      ngayVN(kb.ky_nam_truoc.tu) + " – " + ngayVN(kb.ky_nam_truoc.den) + "/" + kb.ky_nam_truoc.tu.slice(0, 4)
      + " · doanh số " + vs(kb.so_voi_nam_truoc && kb.so_voi_nam_truoc.doanh_so_pt)
      + (kb.ky_nam_truoc.thieu_thang && kb.ky_nam_truoc.thieu_thang.length ? " (thiếu tháng " + kb.ky_nam_truoc.thieu_thang.join(", ") + ")" : ""));
    kK.appendChild(h);
    const cotKy = (ten, lay) => [[ten, lay], ["Đơn", (r) => r.so_don, 1], ["Doanh số", (r) => nghin(r.doanh_so), 1],
      ...(kt ? [["Kỳ trước", (r) => nghin(r.doanh_so_truoc), 1], ["±", (r) => vs(r.vs_truoc_pt), 1]] : []),
      ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1], ["Tỉ suất", (r) => pt(r.ty_suat_pt), 1], ["Quy đổi", (r) => nghin(r.quy_doi), 1]];
    bang(kK, cotKy("Line", (r) => r.line), kb.theo_line || []);
    bang(kK, cotKy("Nhân viên", (r) => r.nhan_vien), kb.theo_nhan_vien || []);
    if (kb.theo_ngay) bang(kK, [["Ngày", (r) => ngayVN(r.ngay)], ["Đơn", (r) => r.so_don, 1], ["Doanh số", (r) => nghin(r.doanh_so), 1],
      ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1], ["Tỉ suất", (r) => pt(r.ty_suat_pt), 1]], kb.theo_ngay);
  }

  const TEN_TH = {
    can_nhac_cat_lo: ["Cân nhắc bán theo thị trường (cắt lỗ) để xoay vốn", "Thị trường đang bán rẻ hơn giá tồn của mình, và hàng tồn chậm hoặc giá đang trượt."],
    ton_cham: ["Tồn chậm — cần đẩy", "Theo tốc độ bán 60 ngày, số tồn đủ bán hơn 60 ngày (hoặc không bán chiếc nào)."],
    thi_truong_len: ["Thị trường đang lên giá — xem lại giá bán/chào", "Min hôm nay cao hơn 30 ngày trước."],
    chao_cao_hon_thi_truong: ["Giá chào B2B cao hơn chỗ rẻ nhất thị trường", "Khách buôn mua chỗ khác rẻ hơn — có thể đang mất đơn."],
    chao_thap_hon_thi_truong: ["Giá chào B2B thấp hơn chỗ rẻ nhất thị trường", "Có thể đang để rơi lãi."],
    gia_tot_can_nhac_nhap: ["Giá đang tốt hẳn — cân nhắc nhập/trữ", "Min NCC thấp hơn mức thường thấy, và mã có cầu (bán 60 ngày hoặc mùa vụ năm trước)."],
    sap_het: ["Bán nhanh, sắp hết hàng", "Số tồn đủ bán dưới 10 ngày."],
  };
  function veBanHang(o, bh) {
    const t = bh.tong || {};
    const k = khoi(o, "Phương án bán — tồn kho, giá thị trường, bảng chào B2B (nghìn đ)",
      "Dữ liệu tồn, Min NCC, giá chào B2B từ Tracking; tốc độ bán 60 ngày tới " + ngayVN(bh.den) + ". "
      + (t.so_ma_ton || 0) + " mã đang tồn, giá trị tồn " + nghin(t.gia_tri_ton) + ". Tín hiệu là gợi ý để xem xét, không phải lệnh.");
    const cot = [["Mã", (r) => r.ma], ["Hàng", (r) => r.ten], ["Tồn", (r) => r.ton_sl, 1], ["Giá tồn", (r) => nghin(r.gia_ton), 1],
      ["Min NCC", (r) => nghin(r.min_ncc) + (r.ncc_re ? " (" + r.ncc_re + ")" : ""), 1], ["Chào B2B", (r) => nghin(r.gia_chao), 1],
      ["Bán 30/60 ngày", (r) => r.ban_sl_30 + " / " + r.ban_sl_60, 1], ["Đủ bán (ngày)", (r) => (r.ngay_ton === null ? "∞" : r.ngay_ton), 1],
      ["Min 30 ngày trước", (r) => nghin(r.min_30_ngay_truoc) + (r.bien_dong_30_pt !== null ? " (" + vs(r.bien_dong_30_pt) + ")" : ""), 1],
      ["Mùa vụ năm trước", (r) => r.ban_sl_mua_vu_nam_truoc || "", 1]];
    for (const [khoa, [ten, giai]] of Object.entries(TEN_TH)) {
      const ds = (bh.tin_hieu || {})[khoa] || [];
      if (!ds.length) continue;
      k.appendChild(el("h4", "tieuDeNx", ten + " — " + ds.length + " mã"));
      k.appendChild(el("p", "viDu", giai));
      bang(k, khoa === "can_nhac_cat_lo" ? [...cot, ["Lỗ nếu bán theo TT", (r) => nghin(r.lo_neu_ban_theo_thi_truong), 1]] : cot, ds);
    }
  }

  function veTatCa(d) {
    const o = $("noiDungPhanTich");
    o.innerHTML = "";
    kyDangXem = d.ky;
    $("tieuDePhanTich").textContent = d.tieu_de || ("Số liệu hiện tại " + (d.ky ? d.ky.slice(5) + "/" + d.ky.slice(0, 4) : ""));

    const cd = d.cho_duyet;
    if (cd && cd.tong > 0) {
      const b = el("p", "canhBaoDam");
      b.appendChild(document.createTextNode("⚠ Còn " + cd.tong + " mục chờ duyệt — số liệu dưới đây còn tạm tính. "));
      const n = el("button", "nutNho", "Mở Chờ duyệt");
      n.type = "button";
      n.addEventListener("click", () => { location.hash = "#cho-duyet"; });
      b.appendChild(n);
      o.appendChild(b);
    }
    for (const [loi, cau] of [[d.loi_nguon_crm, "chưa đối chiếu được CRM"], [d.loi_nguon_kpi, "chưa đọc được bảng KPI"],
                              [d.loi_nhan_xet, "chưa đọc được lời nhận xét"]]) {
      if (loi) o.appendChild(el("p", "canhBao", "Lưu ý: " + cau + " (" + loi + ")."));
    }

    const xuat = el("button", "nutNho", "⬇ Xuất Excel");
    xuat.type = "button";
    xuat.addEventListener("click", () => xuatExcel(d));
    o.appendChild(xuat);
    if (d.nhan_xet && d.nhan_xet.noi_dung) veNhanXet(o, d.nhan_xet);
    else if (!d.la_ban_chup) o.appendChild(el("p", "viDu", "Số liệu tính ngay lúc mở — chưa có lời nhận xét. Lời nhận xét có ở các báo cáo trong danh sách bên trái."));

    /* Kỳ báo cáo (CN: tuần; T3/T5: từ lần báo cáo trước; mùng 3: tháng) */
    if (d.ky_bao_cao) veKyBaoCao(o, d.ky_bao_cao);

    /* Tổng quan */
    const t = d.tong || {};
    const kTong = khoi(o, "Lũy kế tháng (nghìn đ)");
    const hang4 = el("div", "hangThe");
    the(hang4, "Doanh số", nghin(t.doanh_so), (t.so_don || 0) + " đơn · cùng kỳ tháng trước " + vs(t.vs_thang_truoc_mtd_pt));
    the(hang4, "Lợi nhuận", nghin(t.loi_nhuan), "tỉ suất " + pt(t.ty_suat_pt)
      + (t.don_thieu_loi_nhuan ? " · " + t.don_thieu_loi_nhuan + " đơn còn thiếu giá" : ""));
    the(hang4, "Quy đổi / KPI", nghin(t.quy_doi) + " / " + nghin(t.kpi),
      "đạt " + pt(t.dat_pt) + " · tháng đã qua " + pt(t.tien_do_pt),
      t.dat_pt !== null && t.tien_do_pt !== null && t.dat_pt < t.tien_do_pt ? "theCham" : null);
    the(hang4, "Dự phóng cuối tháng", pt(t.du_phong_dat_pt) + " KPI", "quy đổi ≈ " + nghin(t.du_phong_quy_doi));
    kTong.appendChild(hang4);
    const nx = d.ngay_xet;
    if (nx) {
      kTong.appendChild(el("p", "tomTatDon", "Ngày " + ngayVN(nx.ngay) + ": doanh số " + nghin(nx.doanh_so)
        + ", lợi nhuận " + nghin(nx.loi_nhuan) + " (" + pt(nx.ty_suat_pt) + "), " + nx.so_don + " đơn — so với trung bình các ngày trước "
        + vs(nx.vs_tb_pt) + "."));
    }

    /* Theo line */
    const kLine = khoi(o, "Theo line (nghìn đ)", "Tô đỏ: đạt KPI thấp hơn phần tháng đã qua (chậm tiến độ).");
    bang(kLine, [
      ["Line", (r) => r.line], ["Doanh số", (r) => nghin(r.doanh_so), 1], ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1],
      ["Tỉ suất / hệ số", (r) => pt(r.ty_suat_pt) + " / " + pt(r.he_so_pt), 1], ["Quy đổi", (r) => nghin(r.quy_doi), 1],
      ["KPI", (r) => nghin(r.kpi), 1], ["Đạt", (r) => pt(r.dat_pt), 1], ["Dự phóng", (r) => pt(r.du_phong_dat_pt), 1],
      ["Vs cùng kỳ T.trước", (r) => vs(r.vs_thang_truoc_mtd_pt), 1],
    ], d.theo_line || [], (r) => (r.cham_tien_do ? "hangCham" : null));

    /* Cờ 1 — dòng âm */
    const am = d.co || {};
    const ta = am.dong_am_tong || { so_dong: 0, loi_nhuan: 0, theo_loai: {} };
    const kAm = khoi(o, "Dòng làm doanh số quy đổi âm — " + ta.so_dong + " dòng, lợi nhuận " + nghin(ta.loi_nhuan),
      Object.entries(ta.theo_loai || {}).map(([l, x]) => (LOAI[l] || l) + ": " + x.so_dong + " dòng, " + nghin(x.loi_nhuan)).join(" · ")
      + (am.chiet_khau && am.chiet_khau.so_dong ? " · Chiết khấu gộp (không phải mã hàng): " + am.chiet_khau.so_dong + " dòng, " + nghin(am.chiet_khau.tien) : "")
      + (am.qua_tang_nho && am.qua_tang_nho.so_dong ? " · Quà tặng dưới 500 nghìn (không liệt kê): " + am.qua_tang_nho.so_dong + " dòng, " + nghin(am.qua_tang_nho.loi_nhuan) : "")
      + (am.tra_lai && am.tra_lai.so_dong ? " · Hàng trả lại và phiếu thu hồi (bù trừ đơn gốc, không liệt kê): " + am.tra_lai.so_dong + " dòng, " + nghin(am.tra_lai.loi_nhuan) : "")
      + (d.da_an && d.da_an.dong_am ? " · Đang ẩn " + d.da_an.dong_am + " dòng đã kiểm tra." : ""));
    bang(kAm, [
      COT_KIEM, ["Ngày", (r) => ngayVN(r.ngay)], ["Số CT", (r) => r.so_ct], ["Line · NV", ai], ["Hàng", hang],
      ["SL", (r) => r.sl, 1], ["Giá bán", (r) => nghin(r.gia_ban), 1], ["Giá nhập", giaNhap, 1],
      ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1], ["Loại", (r) => LOAI[r.loai] || r.loai],
    ], am.dong_am || [], (r) => (r.loai === "ban-lo" ? "hangCham" : null));

    /* Phiếu thu hồi chưa truy ra đơn gốc (30/11/2026) */
    if (am.thu_hoi_chua_khop && am.thu_hoi_chua_khop.length) {
      const kTh = khoi(o, "Phiếu thu hồi chưa trừ được đơn gốc — " + am.thu_hoi_chua_khop.length + " dòng",
        "Tên hàng ghi số đơn gốc nhưng report không tìm thấy đơn đó trong tháng (đơn ở tháng khác, hoặc đơn có nhiều mặt hàng mà không rõ món nào). Doanh số đơn gốc CHƯA bị trừ.");
      bang(kTh, [
        ["Ngày", (r) => ngayVN(r.ngay)], ["Số CT", (r) => r.so_ct], ["Line · NV", ai], ["Hàng", (r) => r.ten],
        ["Đơn gốc", (r) => r.don_goc || "—"],
        ["Lý do", (r) => (r.ly_do === "chua-ro-dong" ? "đơn gốc có nhiều mặt hàng, không rõ món nào" : "không thấy đơn gốc trong tháng")],
      ], am.thu_hoi_chua_khop);
    }

    /* Cờ 2 — tỉ suất cao bất thường */
    const tc = am.ty_suat_cao_tong || { so_dong: 0, lai_vuot: 0 };
    const kCao = khoi(o, "Tỉ suất lợi nhuận cao bất thường — " + tc.so_dong + " dòng, lãi vượt " + nghin(tc.lai_vuot),
      "Gắn cờ khi tỉ suất của dòng ≥ " + ((d.nguong && d.nguong.boi_ty_suat_cao) || 1.3).toLocaleString("vi-VN")
      + " × hệ số quy đổi của dòng (Nội thành 2%, gia dụng 8%, Tín Phát 7,5%, line khác 5,5%); riêng Shopee: chỉ khi tỉ suất vượt 20%; và lãi vượt phải trên 1 triệu. Lãi dày bất thường thường là giá nhập sai."
      + (d.da_an && d.da_an.ty_suat_cao ? " Đang ẩn " + d.da_an.ty_suat_cao + " dòng đã kiểm tra." : ""));
    bang(kCao, [
      COT_KIEM, ["Ngày", (r) => ngayVN(r.ngay)], ["Số CT", (r) => r.so_ct], ["Line · NV", ai], ["Hàng", hang],
      ["Giá bán", (r) => nghin(r.gia_ban), 1], ["Giá nhập", giaNhap, 1],
      ["Tỉ suất / ngưỡng", (r) => pt(r.ty_suat_pt) + " / " + pt(r.nguong_pt), 1], ["Lãi vượt", (r) => nghin(r.lai_vuot), 1],
      ["Ghi chú", (r) => (r.don_co_chiet_khau ? "đơn có chiết khấu, tỉ suất cả đơn " + pt(r.ty_suat_don_pt) : "")],
    ], am.ty_suat_cao || []);

    /* Phương án bán — tồn kho, thị trường, B2B (30/11/2026, `ban-hang.mjs`) */
    if (d.ban_hang) veBanHang(o, d.ban_hang);
    else if (d.loi_ban_hang) o.appendChild(el("p", "canhBao", "Chưa có mục Phương án bán: chưa đọc được tồn kho/giá thị trường từ Tracking (" + d.loi_ban_hang + ")."));

    /* Nhân viên */
    const kNv = khoi(o, "Theo nhân viên (nghìn đ)");
    bang(kNv, [
      ["Nhân viên", (r) => r.nhan_vien], ["Line", (r) => r.line || "—"], ["Đơn", (r) => r.so_don, 1],
      ["Doanh số", (r) => nghin(r.doanh_so), 1], ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1],
      ["Tỉ suất", (r) => pt(r.ty_suat_pt), 1], ["Quy đổi", (r) => nghin(r.quy_doi), 1],
      ["Dòng âm", (r) => r.dong_am || "", 1], ["Lãi dày", (r) => r.dong_ty_suat_cao || "", 1],
    ], d.theo_nhan_vien || []);

    /* Ngành, hãng, mặt hàng */
    const cotGop = (ten, lay) => [[ten, lay], ["SL", (r) => r.so_luong, 1], ["Doanh số", (r) => nghin(r.doanh_so), 1],
      ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1], ["Tỉ suất", (r) => pt(r.ty_suat_pt), 1]];
    bang(khoi(o, "Ngành hàng — 15 ngành doanh số cao nhất"), cotGop("Ngành", (r) => r.nganh), d.theo_nganh || []);
    bang(khoi(o, "Hãng — 15 hãng doanh số cao nhất"), cotGop("Hãng", (r) => r.hang), d.theo_hang || []);
    bang(khoi(o, "Mặt hàng — 15 mặt hàng doanh số cao nhất"), cotGop("Mặt hàng", hang), (d.mat_hang_top || []).slice(0, 15));

    /* Theo ngày — thanh dài theo doanh số (định dạng) */
    const kNgay = khoi(o, "Theo ngày (nghìn đ)");
    const max = Math.max(1, ...(d.theo_ngay || []).map((r) => Math.abs(r.doanh_so || 0)));
    bang(kNgay, [
      ["Ngày", (r) => ngayVN(r.ngay) + (r.ngay === d.hom_nay ? " (sáng nay)" : "")], ["Đơn", (r) => r.so_don, 1],
      ["Doanh số", (r) => nghin(r.doanh_so), 1], ["Lợi nhuận", (r) => nghin(r.loi_nhuan), 1],
      ["", (r) => "▇".repeat(Math.max(0, Math.round(Math.abs(r.doanh_so || 0) * 20 / max)))],
    ], d.theo_ngay || []);

    if (d.chua_co_gia && d.chua_co_gia.so_dong) {
      o.appendChild(el("p", "viDu", "Còn " + d.chua_co_gia.so_dong + " dòng chưa có giá nhập — lợi nhuận của chúng chưa tính vào các con số trên."));
    }

  }

  /* ---------- DANH SÁCH BÁO CÁO + CỘT TRÁI (30/11/2026) ----------
   * Chủ dự án: vào Phân tích thì thấy DANH SÁCH báo cáo trước; mở một báo
   * cáo thì danh sách nằm ở cột trái để bấm qua lại, không phải kéo xuống. */
  let dsBaoCao = [];
  let locLoai = "";
  let dangXem = null;          // { ky, khoa } | { song: true }

  async function taiDanhSach() {
    const r = await goi("/api/phan-tich/lich-su");
    dsBaoCao = r.bao_cao || [];
  }
  const tenBc = (x) => (TEN_LOAI[x.loai] || "Báo cáo") + (x.tu ? " " + ngayVN(x.tu) + " – " + ngayVN(x.den) : "");
  const locDs = () => dsBaoCao.filter((x) => !locLoai || x.loai === locLoai);

  function nutLoc(cha, sauKhiDoi) {
    const nut = el("div", "hangNut");
    for (const [nhan, gt] of [["Tất cả", ""], ["Tuần", "tuan"], ["Định kỳ", "dinh-ky"], ["Tháng", "thang"]]) {
      const n = el("button", "nutNho" + (locLoai === gt ? " dangChon" : ""), nhan);
      n.type = "button";
      n.addEventListener("click", () => { locLoai = gt; sauKhiDoi(); });
      nut.appendChild(n);
    }
    cha.appendChild(nut);
  }

  /** Màn đầu: danh sách báo cáo, cột trái ẩn. */
  function veManDanhSach() {
    dangXem = null;
    $("dsPhanTich").hidden = true;
    $("nutKyPhanTich").innerHTML = "";
    $("tieuDePhanTich").textContent = "Báo cáo phân tích";
    const o = $("noiDungPhanTich");
    o.innerHTML = "";
    const k = khoi(o, "Danh sách báo cáo", "Báo cáo tuần (Chủ nhật), định kỳ (thứ Ba, thứ Năm), tháng (mùng 3). Bấm để mở.");
    nutLoc(k, veManDanhSach);
    const song = el("button", "nutNho", "⚡ Xem số liệu hiện tại (tính ngay, chưa có nhận xét)");
    song.type = "button";
    song.addEventListener("click", () => moSong(""));
    k.appendChild(song);
    const lk = (x) => {
      const a = el("button", "nutLink", tenBc(x));
      a.type = "button";
      a.addEventListener("click", () => moBaoCao(x));
      return a;
    };
    bang(k, [["Làm ngày", (x) => ngayVN(x.ngay) + "/" + x.ngay.slice(0, 4)], ["Báo cáo", lk],
      ["Doanh số kỳ", (x) => nghin(x.doanh_so), 1], ["Lợi nhuận kỳ", (x) => nghin(x.loi_nhuan), 1]], locDs());
  }

  /** Cột trái khi đang xem một báo cáo. */
  function veCotTrai() {
    const a = $("dsPhanTich");
    a.hidden = false;
    a.innerHTML = "";
    const ve = el("button", "nutNho", "☰ Danh sách");
    ve.type = "button";
    ve.addEventListener("click", veManDanhSach);
    a.appendChild(ve);
    nutLoc(a, veCotTrai);
    const song = el("button", "mucBc" + (dangXem && dangXem.song ? " dangXem" : ""), "⚡ Số liệu hiện tại");
    song.type = "button";
    song.addEventListener("click", () => moSong(""));
    a.appendChild(song);
    let thang = "";
    for (const x of locDs()) {
      if (x.ky !== thang) { thang = x.ky; a.appendChild(el("div", "nhomBc", "Tháng " + x.ky.slice(5) + "/" + x.ky.slice(0, 4))); }
      const n = el("button", "mucBc" + (dangXem && dangXem.khoa === x.khoa && dangXem.ky === x.ky ? " dangXem" : ""));
      n.type = "button";
      n.appendChild(el("span", null, tenBc(x)));
      n.appendChild(el("span", "viDu", "làm " + ngayVN(x.ngay)));
      n.addEventListener("click", () => moBaoCao(x));
      a.appendChild(n);
    }
  }

  async function moBaoCao(x) {
    dangXem = { ky: x.ky, khoa: x.khoa };
    veCotTrai();
    $("nutKyPhanTich").innerHTML = "";
    $("loiPhanTich").textContent = "";
    const o = $("noiDungPhanTich");
    o.innerHTML = '<p class="dangTai">Đang mở báo cáo…</p>';
    try {
      const b = await goi("/api/phan-tich/bao-cao?ky=" + encodeURIComponent(x.ky) + "&khoa=" + encodeURIComponent(x.khoa));
      const sl = b.so_lieu || {};
      veTatCa({ ...sl, ky: sl.ky || x.ky, la_ban_chup: true,
        tieu_de: tenBc({ ...x, loai: b.loai || x.loai, tu: b.tu || x.tu, den: b.den || x.den }) + " · làm ngày " + ngayVN(x.khoa.slice(0, 10)),
        nhan_xet: { noi_dung: b.noi_dung, may: b.may, luc: b.luc, ngay: x.khoa.slice(0, 10) } });
      if (!sl.theo_nganh) o.appendChild(el("p", "viDu", "Báo cáo này làm trước khi lưu trọn số liệu — chỉ còn nhận xét và số chính."));
    } catch (e) {
      o.innerHTML = "";
      $("loiPhanTich").textContent = "Không mở được báo cáo: " + e.message;
    }
  }

  let ky = "";
  async function moSong(kyMoi) {
    ky = kyMoi;
    dangXem = { song: true };
    veCotTrai();
    veNutKy();
    $("loiPhanTich").textContent = "";
    $("noiDungPhanTich").innerHTML = '<p class="dangTai">Đang tính số liệu… (mươi giây)</p>';
    try {
      veTatCa(await goi("/api/phan-tich" + (ky ? "?ky=" + encodeURIComponent(ky) : "")));
    } catch (e) {
      $("noiDungPhanTich").innerHTML = "";
      $("loiPhanTich").textContent = "Không tải được: " + e.message;
    }
  }

  function kyLui(n) {
    const t = new Date(Date.now() + 7 * 3600 * 1000);
    const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - n, 1));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  }

  function veNutKy() {
    const o = $("nutKyPhanTich");
    o.innerHTML = "";
    for (const [nhan, gt] of [["Tháng của hôm qua", ""], ["Tháng này", kyLui(0)], ["Tháng trước", kyLui(1)]]) {
      const n = el("button", "nutNho" + (ky === gt ? " dangChon" : ""), nhan);
      n.type = "button";
      n.addEventListener("click", () => moSong(gt));
      o.appendChild(n);
    }
  }

  /* ---------- XUẤT EXCEL (30/11/2026) ----------
   * Chỉ chép những con số báo cáo đang hiện thành các sheet — không tính gì
   * thêm (LUẬT SỐ 1). Tiền để ở đơn vị ĐỒNG, ô số thật để cộng/lọc trong Excel. */
  function xuatExcel(d) {
    const s = [];
    const sheet = (ten, cot, dong, rong) => s.push({ ten_sheet: ten, cot, dong, rong_cot: rong || cot.map(() => 16) });
    const sv = (v) => (v === null || v === undefined ? "" : v);
    if (d.nhan_xet && d.nhan_xet.noi_dung)
      sheet("Nhận xét", ["Nhận xét"], String(d.nhan_xet.noi_dung).split(/\r?\n/).map((x) => [x.replace(/\*\*/g, "")]), [140]);
    const kb = d.ky_bao_cao;
    if (kb) {
      const kt = kb.ky_truoc, kn = kb.ky_nam_truoc, so = kb.so_voi_truoc || {}, sn = kb.so_voi_nam_truoc || {};
      sheet("Kỳ báo cáo", ["Chỉ tiêu", "Kỳ này " + kb.tu + " → " + kb.den, "Kỳ trước", "± kỳ trước (%)", "Cùng kỳ năm trước", "± năm trước (%)"], [
        ["Doanh số", sv(kb.tong.doanh_so), sv(kt && kt.tong.doanh_so), sv(so.doanh_so_pt), sv(kn && kn.tong.doanh_so), sv(sn.doanh_so_pt)],
        ["Lợi nhuận", sv(kb.tong.loi_nhuan), sv(kt && kt.tong.loi_nhuan), sv(so.loi_nhuan_pt), "", ""],
        ["Tỉ suất (%)", sv(kb.tong.ty_suat_pt), sv(so.ty_suat_truoc_pt), "", "", ""],
        ["Quy đổi", sv(kb.tong.quy_doi), sv(kt && kt.tong.quy_doi), sv(so.quy_doi_pt), "", ""],
        ["Số đơn", sv(kb.tong.so_don), sv(kt && kt.tong.so_don), sv(so.so_don_pt), sv(kn && kn.tong.so_don), sv(sn.so_don_pt)],
      ], [22, 22, 16, 14, 18, 14]);
      const cotKy = ["Đơn", "Doanh số", "Kỳ trước", "± (%)", "Lợi nhuận", "Tỉ suất (%)", "Quy đổi"];
      const hangKy = (r) => [sv(r.so_don), sv(r.doanh_so), sv(r.doanh_so_truoc), sv(r.vs_truoc_pt), sv(r.loi_nhuan), sv(r.ty_suat_pt), sv(r.quy_doi)];
      sheet("Kỳ - Line", ["Line", ...cotKy], (kb.theo_line || []).map((r) => [r.line, ...hangKy(r)]));
      sheet("Kỳ - Nhân viên", ["Nhân viên", ...cotKy], (kb.theo_nhan_vien || []).map((r) => [r.nhan_vien, ...hangKy(r)]));
      if (kb.nhan_vien_nganh) sheet("Kỳ - NV x Ngành", ["Nhân viên", "Ngành", "SL", "Doanh số", "Lợi nhuận", "Tỉ suất (%)"],
        kb.nhan_vien_nganh.map((r) => [r.nhan_vien, r.nganh, sv(r.so_luong), sv(r.doanh_so), sv(r.loi_nhuan), sv(r.ty_suat_pt)]));
    }
    const t = d.tong || {};
    sheet("Lũy kế tháng", ["Line", "Doanh số", "Lợi nhuận", "Tỉ suất (%)", "Hệ số (%)", "Quy đổi", "KPI", "Đạt (%)", "Dự phóng (%)", "Vs cùng kỳ T.trước (%)"],
      [...(d.theo_line || []).map((r) => [r.line, sv(r.doanh_so), sv(r.loi_nhuan), sv(r.ty_suat_pt), sv(r.he_so_pt), sv(r.quy_doi), sv(r.kpi), sv(r.dat_pt), sv(r.du_phong_dat_pt), sv(r.vs_thang_truoc_mtd_pt)]),
       ["TỔNG", sv(t.doanh_so), sv(t.loi_nhuan), sv(t.ty_suat_pt), "", sv(t.quy_doi), sv(t.kpi), sv(t.dat_pt), sv(t.du_phong_dat_pt), sv(t.vs_thang_truoc_mtd_pt)]]);
    const co = d.co || {};
    const cotDong = ["Ngày", "Số CT", "Line", "Nhân viên", "Hàng", "Mã", "SL", "Giá bán", "Giá nhập", "Lợi nhuận"];
    const hangDong = (r) => [r.ngay, r.so_ct, sv(r.line), sv(r.nhan_vien), r.ten, sv(r.ma), sv(r.sl), sv(r.gia_ban), sv(r.gia_nhap), sv(r.loi_nhuan)];
    sheet("Dòng âm", [...cotDong, "Loại"], (co.dong_am || []).map((r) => [...hangDong(r), LOAI[r.loai] || r.loai]));
    sheet("Tỉ suất cao", [...cotDong, "Tỉ suất (%)", "Ngưỡng (%)", "Lãi vượt"], (co.ty_suat_cao || []).map((r) => [...hangDong(r), sv(r.ty_suat_pt), sv(r.nguong_pt), sv(r.lai_vuot)]));
    const cotGop = ["SL", "Doanh số", "Lợi nhuận", "Tỉ suất (%)"];
    const hangGop = (r) => [sv(r.so_luong), sv(r.doanh_so), sv(r.loi_nhuan), sv(r.ty_suat_pt)];
    sheet("Nhân viên (tháng)", ["Nhân viên", "Line", "Đơn", "Doanh số", "Lợi nhuận", "Tỉ suất (%)", "Quy đổi"],
      (d.theo_nhan_vien || []).map((r) => [r.nhan_vien, sv(r.line), sv(r.so_don), sv(r.doanh_so), sv(r.loi_nhuan), sv(r.ty_suat_pt), sv(r.quy_doi)]));
    sheet("Ngành", ["Ngành", ...cotGop], (d.theo_nganh || []).map((r) => [r.nganh, ...hangGop(r)]));
    sheet("Hãng", ["Hãng", ...cotGop], (d.theo_hang || []).map((r) => [r.hang, ...hangGop(r)]));
    sheet("Mặt hàng", ["Mặt hàng", "Mã", ...cotGop, "Giá bán BQ", "Giá nhập BQ"],
      (d.mat_hang_top || []).map((r) => [r.ten, sv(r.ma), ...hangGop(r), sv(r.gia_ban_tb), sv(r.gia_nhap_tb)]));
    if (d.ban_hang) {
      const bh = d.ban_hang;
      sheet("Phương án bán", ["Mã", "Hàng", "Ngành", "Hãng", "Tồn", "Giá tồn", "Giá trị tồn", "Min NCC", "NCC rẻ nhất", "Giá chào B2B",
        "Bán 30 ngày", "Bán 60 ngày", "Bán Nội thành 60 ngày", "Đủ bán (ngày)", "Min 30 ngày trước", "Biến động (%)",
        "Min thấp nhất LS", "Min trung vị LS", "Mùa vụ năm trước", "Tỉ suất 60 ngày (%)", "Tín hiệu"],
        (bh.bang || []).map((r) => [r.ma, r.ten, sv(r.nganh), sv(r.hang), sv(r.ton_sl), sv(r.gia_ton), sv(r.gia_tri_ton), sv(r.min_ncc), sv(r.ncc_re),
          sv(r.gia_chao), sv(r.ban_sl_30), sv(r.ban_sl_60), sv(r.ban_noi_thanh_60), sv(r.ngay_ton), sv(r.min_30_ngay_truoc), sv(r.bien_dong_30_pt),
          sv(r.min_thap_nhat_ls), sv(r.min_trung_vi_ls), sv(r.ban_sl_mua_vu_nam_truoc), sv(r.ty_suat_60_pt), (r.tin_hieu || []).join(", ")]));
    }
    sheet("Theo ngày", ["Ngày", "Đơn", "Doanh số", "Lợi nhuận"], (d.theo_ngay || []).map((r) => [r.ngay, sv(r.so_don), sv(r.doanh_so), sv(r.loi_nhuan)]));
    const ten = (d.tieu_de || ("Số liệu " + (d.ky || ""))).replace(/[\/–·]/g, "-").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim();
    window.GhiXlsx.taiVeNhieu(s, ten + ".xlsx");
  }

  async function moMan() {
    for (const id of ["manChu", "manTaiLen", "manChoDuyet"]) { const m = $(id); if (m) m.hidden = true; }
    $("manPhanTich").hidden = false;
    if (location.hash !== "#phan-tich") history.replaceState(null, "", "#phan-tich");
    $("loiPhanTich").textContent = "";
    $("noiDungPhanTich").innerHTML = '<p class="dangTai">Đang tải danh sách báo cáo…</p>';
    try {
      await taiDanhSach();
      veManDanhSach();
    } catch (e) {
      $("noiDungPhanTich").innerHTML = "";
      $("loiPhanTich").textContent = "Không tải được danh sách báo cáo: " + e.message;
    }
  }

  function dongMan() {
    $("manPhanTich").hidden = true;
    $("manChu").hidden = false;
    history.replaceState(null, "", location.pathname + location.search);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const nut = $("thePhanTich");
    if (nut) nut.addEventListener("click", moMan);
    const quay = $("nutQuayPhanTich");
    if (quay) quay.addEventListener("click", dongMan);
    let daMoTuLink = false;
    firebase.auth().onAuthStateChanged(function (user) {
      if (!user) { $("manPhanTich").hidden = true; daMoTuLink = false; return; }
      if (!daMoTuLink && location.hash === "#phan-tich") { daMoTuLink = true; moMan(); }
    });
    window.addEventListener("hashchange", function () {
      if (location.hash === "#phan-tich" && firebase.auth().currentUser) moMan();
      else if (location.hash === "#cho-duyet") $("manPhanTich").hidden = true;
    });
  });
})();
