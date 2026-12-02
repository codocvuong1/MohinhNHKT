/**
 * Dữ liệu thông số kỹ thuật mô hình nhà tre "6-member family" (Tỷ lệ 1:25)
 * Nguồn: thong_so_thanh_tre.md & ảnh trình tự lắp đặt 13 bước.
 */
window.BambooHouse = window.BambooHouse || {};

(function (ns) {
  'use strict';

  const GROUPS = {
    foundation: { id: 'foundation', label: 'Móng & Hệ nổi', color: '#4da3ff' },
    structure: { id: 'structure', label: 'Khung sàn & Cột', color: '#e6b45c' },
    envelope: { id: 'envelope', label: 'Nội thất & Bao che', color: '#8fd18a' },
    roof: { id: 'roof', label: 'Hệ mái & Tán sao', color: '#f3d08a' },
    extension: { id: 'extension', label: 'Mở rộng 8 người', color: '#e58e73' }
  };

  const PARTS = [
    {
      id: 'step-01',
      code: 'B1',
      stepNumber: 1,
      title: 'Bước 1: Cọc neo thép & vòng dẫn hướng',
      shortTitle: 'Cọc neo thép',
      group: 'foundation',
      elevation: '0 → 150 mm (20 mm cắm đế)',
      stickSummary: '4 que tre sơn xám đậm / thép Ø3',
      summary: '4 cọc neo định vị ở chính giữa 4 mặt ngoài cạnh khe ghép 2 module (cách nhau ≈ 200 mm), giữ nhà ổn định theo phương ngang khi chuyển sang chế độ nổi trên phao.',
      items: [
        { code: '1.1', name: 'Cọc neo đứng', spec: '4 × 170 mm (150 mm nổi + 20 mm cắm đế)', qty: '4 que', material: 'Que tre sơn xám đậm hoặc thép/nhôm Ø3' },
        { code: '1.2', name: 'Vòng dẫn hướng nối sàn', spec: '4 vòng cao 5 mm tại cao độ dầm sàn', qty: '4 vòng', material: 'Ống hút cắt ngắn 5 mm hoặc quấn chỉ' }
      ],
      tip: 'Đặt sát mép ngoài khung sàn trên 4 mặt đối diện, ngay cạnh khe nối giữa hai module giống trụ xám trong ảnh hoàn thiện.',
      explodedOffset: { x: 0, y: -12, z: 0 },
      radialExplode: 88,
      gridPos: { x: -620, y: 0, z: -340 },
      focusRadius: 155
    },
    {
      id: 'step-02',
      code: 'B2',
      stepNumber: 2,
      title: 'Bước 2: Đà nền ghép đôi',
      shortTitle: 'Đà nền',
      group: 'foundation',
      elevation: '0 → 3 mm',
      stickSummary: '8 que Ø3 × 264 mm',
      summary: '4 hàng đà nền chạy song song cách nhau 88 mm (tại các trục -132, -44, +44, +132 mm), mỗi hàng ghép đôi 2 thanh Ø3 mm để mô phỏng cây tre lớn chịu lực dưới cùng.',
      items: [
        { code: '2.1', name: 'Đà nền (4 thanh ghép đôi)', spec: '8 × 264 mm, cách nhau 88 mm', qty: '8 que', material: 'Que tre Ø3 mm ghép đôi' }
      ],
      tip: 'Dán song song thật khít hai thanh trên mặt phẳng chuẩn trước khi dựng hàng cột trốn.',
      explodedOffset: { x: 0, y: -115, z: 0 },
      gridPos: { x: -320, y: 0, z: -340 },
      focusRadius: 150
    },
    {
      id: 'step-03',
      code: 'B3',
      stepNumber: 3,
      title: 'Bước 3: Cột trốn (chân cọc ngắn)',
      shortTitle: 'Cột trốn',
      group: 'foundation',
      elevation: '3 → 27 mm',
      stickSummary: '2 que (20 đoạn × 24 mm)',
      summary: 'Hệ 20 chân cọc ngắn cao 24 mm bố trí theo lưới 4 hàng × 5 cột (bước trục 66 mm theo phương Z, 88 mm theo phương X), nâng toàn bộ khung sàn cách mặt nền tạo khoang đặt phao.',
      items: [
        { code: '3.1', name: 'Cột trốn lưới 4 × 5', spec: '20 × 24 mm, bước 66 × 88 mm', qty: '2 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Cắt đồng loạt 20 đoạn bằng cữ 24 mm để mặt phẳng dầm sàn phía trên đạt độ phẳng tuyệt đối.',
      explodedOffset: { x: 0, y: -74, z: 0 },
      gridPos: { x: 0, y: 0, z: -340 },
      focusRadius: 140
    },
    {
      id: 'step-04',
      code: 'B4',
      stepNumber: 4,
      title: 'Bước 4: Dầm sàn 2 lớp & giằng chéo',
      shortTitle: 'Dầm sàn & giằng',
      group: 'foundation',
      elevation: '27 → 33 mm',
      stickSummary: '13 que (4 + 5 + 4)',
      summary: 'Khung dầm 2 lớp trực giao đỡ toàn bộ tải trọng nhà: lớp 1 cùng hướng đà nền, lớp 2 dài 296 mm thò ra 16 mm mỗi bên, kết hợp 32 thanh giằng chéo chữ A/X chống xô lệch ngang.',
      items: [
        { code: '4.1', name: 'Dầm sàn lớp 1', spec: '4 × 264 mm (cùng hướng đà nền)', qty: '4 que', material: 'Que tre Ø3 mm' },
        { code: '4.2', name: 'Dầm sàn lớp 2 (vuông góc)', spec: '5 × 296 mm, cách 66 mm, thò 16 mm/bên', qty: '5 que', material: 'Que tre Ø3 mm' },
        { code: '4.3', name: 'Giằng chéo chữ A/X', spec: '32 × 30 mm, cắt vát đầu 45°', qty: '4 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Kiểm tra hai đường chéo khung sàn đạt ≈ 373 mm trước khi dán cố định giằng chéo và mặt sàn.',
      explodedOffset: { x: 0, y: -34, z: 0 },
      gridPos: { x: 320, y: 0, z: -340 },
      focusRadius: 155
    },
    {
      id: 'step-05',
      code: 'B5',
      stepNumber: 5,
      title: 'Bước 5: Phao thùng phi 200L (tái chế)',
      shortTitle: '16 phao thùng phi',
      group: 'foundation',
      elevation: '3 → 27 mm',
      stickSummary: '16 thùng Ø23 × 35 mm',
      summary: '16 thùng phi nhựa/thép 200L (ngoài thật Ø0,58 × 0,88 m) đặt nằm ngang trong 16 ô lưới dưới gầm sàn (4 × 4 ô), sơn xanh dương, giúp căn nhà nổi an toàn khi nước dâng.',
      items: [
        { code: '5.1', name: 'Thùng phi 200L đặt nằm', spec: '16 thùng (4 × 4 ô), Ø23 × 35 mm', qty: '16 cái', material: 'Lõi giấy / ống nhựa / xốp tròn sơn xanh dương' }
      ],
      tip: 'Chi tiết không bắt buộc nếu làm nhà cố định trên cạn, nhưng là điểm nhấn đặc trưng của mô hình nhà thích ứng lũ.',
      explodedOffset: { x: -235, y: -28, z: 45 },
      gridPos: { x: 620, y: 0, z: -340 },
      focusRadius: 145
    },
    {
      id: 'step-06a',
      code: 'B6A',
      stepNumber: 6,
      title: 'Bước 6A: Dầm phụ & Mặt sàn',
      shortTitle: 'Dầm phụ & sàn',
      group: 'structure',
      elevation: '33 → 37,5 mm',
      stickSummary: '13 que + 1 tấm sàn 264×264',
      summary: '13 dầm phụ cách đều 22 mm đỡ mặt sàn phẳng 264 × 264 × 1,5 mm bằng tre ép hoặc balsa khắc rãnh nan cách 3 mm (hoặc lát từ 88 thanh que Ø3 × 264 mm).',
      items: [
        { code: '6.1', name: 'Dầm phụ sàn (cách 22 mm)', spec: '13 × 264 mm', qty: '13 que', material: 'Que tre Ø3 mm' },
        { code: '6.2', name: 'Tấm mặt sàn', spec: '1 tấm 264 × 264 × 1,5 mm, khắc nan 3 mm', qty: '0 que', material: 'Tre ép hoặc gỗ balsa 1,5 mm' },
        { code: '6.2b', name: 'Phương án lát sàn bằng que', spec: '88 × 264 mm (thay tấm 6.2)', qty: '(88 que)', material: 'Que tre Ø3 mm (tùy chọn)' }
      ],
      tip: 'Dùng tấm tre ép/balsa khắc đường nan 3 mm vừa phẳng, nhẹ, vừa tiết kiệm gần 90 que tre.',
      explodedOffset: { x: 0, y: 12, z: 0 },
      gridPos: { x: -640, y: 0, z: 30 },
      focusRadius: 150
    },
    {
      id: 'step-06b',
      code: 'B6B',
      stepNumber: 6,
      title: 'Bước 6B: Hệ cột 4 module độc lập',
      shortTitle: 'Cột 4 module',
      group: 'structure',
      elevation: '33 → 145 mm',
      stickSummary: '8 que (16 cột × 112 mm)',
      summary: '4 module vuông 132 × 132 mm ghép lại thành mặt bằng 2 × 2. Mỗi module có 4 cột góc dài 112 mm đứng trên dầm lớp 2; khi ghép cạnh nhau tự tạo thành cột đôi ở biên và cụm 4 cột ở tâm nhà.',
      items: [
        { code: '6.3', name: 'Cột góc 4 module (4 × 4 cột)', spec: '16 × 112 mm (cột đôi biên & cụm 4 giữa)', qty: '8 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Dựng riêng 4 khung module 132 × 132 trên mặt bàn rồi dán lên sàn; khe hở giữa hai cột ghép đôi không quá 0,5 mm.',
      explodedOffset: { x: 0, y: 66, z: 0 },
      moduleFan: 18,
      gridPos: { x: -320, y: 0, z: 30 },
      focusRadius: 155
    },
    {
      id: 'step-07',
      code: 'B7',
      stepNumber: 7,
      title: 'Bước 7: Khung đỉnh & đòn tay trần',
      shortTitle: 'Khung đỉnh & đòn tay',
      group: 'structure',
      elevation: '145 → 151 mm',
      stickSummary: '22 que (8 + 14)',
      summary: 'Hệ dầm đỉnh khóa đầu cột từng module (16 thanh 132 mm) kết hợp các hàng đòn tay trần xếp dày dạng giàn hoa (28 thanh 140 mm, cách nhau 22 mm, nhô 4 mm mỗi đầu).',
      items: [
        { code: '7.1', name: 'Dầm đỉnh & giằng đầu cột', spec: '16 × 132 mm (4 thanh/module)', qty: '8 que', material: 'Que tre Ø3 mm' },
        { code: '7.2', name: 'Đòn tay trần (dạng giàn hoa)', spec: '28 × 140 mm, cách 22 mm, thò 4 mm', qty: '14 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Giữ khoảng cách đòn tay đều 22 mm giúp phần sàn gác và mái bằng phía trên bám keo chắc chắn.',
      explodedOffset: { x: 0, y: 126, z: 0 },
      gridPos: { x: 660, y: 0, z: 30 },
      focusRadius: 155
    },
    {
      id: 'step-08',
      code: 'B8',
      stepNumber: 8,
      title: 'Bước 8: Khối nội thất WC & bếp',
      shortTitle: 'Khối WC & bếp',
      group: 'envelope',
      elevation: '37,5 → 125,5 mm',
      stickSummary: 'Formex / bìa cứng trắng',
      summary: 'Hai hộp kỹ thuật đặt ở trung tâm nhà cạnh cụm 4 cột giữa, lắp đặt trước khi đóng tường bao để dễ căn chỉnh vị trí cửa và ống thông gió.',
      items: [
        { code: '8.1', name: 'Khối WC khép kín', spec: '48 × 36 × 88 mm', qty: '1 khối', material: 'Formex hoặc bìa cứng trắng' },
        { code: '8.2', name: 'Khối bếp / kho', spec: '48 × 48 × 70 mm', qty: '1 khối', material: 'Formex hoặc bìa cứng trắng' }
      ],
      tip: 'Lắp hai khối ở trung tâm trước bước 9; sau khi dựng tường vẫn có thể nhìn rõ qua các ô cửa hiên mở.',
      explodedOffset: { x: 235, y: 30, z: 45 },
      gridPos: { x: -30, y: 0, z: 30 },
      focusRadius: 90
    },
    {
      id: 'step-09',
      code: 'B9',
      stepNumber: 9,
      title: 'Bước 9: Tấm tường, cửa lưới & sàn hiên',
      shortTitle: 'Tường, cửa & sàn hiên',
      group: 'envelope',
      elevation: '37,5 → 145 mm',
      stickSummary: '98 que (nhiều chi tiết nhất)',
      summary: '4 mặt đứng đối xứng xoay: mỗi mặt gồm 1 mảng tường nan tre ngang 18 nan (khe 3 mm) kèm dải lưới mắt cáo chéo 45°, và 1 khoang cửa mở có đố đứng, lưới mắt cáo hai bên cùng sàn hiên lật ra ngoài.',
      items: [
        { code: '9.1', name: 'Giằng lanh tô (cao 80 mm)', spec: '8 × 126 mm', qty: '4 que', material: 'Que tre Ø3 mm' },
        { code: '9.2', name: 'Đố đứng khung cửa (4 cửa)', spec: '8 × 80 mm', qty: '3 que', material: 'Que tre Ø3 mm' },
        { code: '9.3', name: 'Nan tường ngang (18 nan/mảng)', spec: '96 × 126 mm, khe hở 3 mm', qty: '48 que', material: 'Que tre Ø3 mm' },
        { code: '9.4', name: 'Lưới mắt cáo (chéo 45°, ô 8 mm)', spec: '≈ 250 × 17 mm (chẻ đôi ≈ 1,5 mm)', qty: '18 que', material: 'Que tre chẻ đôi ~1,5 mm' },
        { code: '9.5', name: 'Sàn hiên: thanh dọc', spec: '8 × 96 mm (4 bộ)', qty: '3 que', material: 'Que tre Ø3 mm' },
        { code: '9.6', name: 'Sàn hiên: dầm + nan lát khít', spec: '120 × 48 mm (bước 3,5 mm)', qty: '20 que', material: 'Que tre Ø3 mm' },
        { code: '9.7', name: 'Thanh chống sàn hiên', spec: '8 × 40 mm', qty: '2 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Dán từng mảng nan tường ngang trên bàn phẳng bằng dưỡng khe 3 mm rồi mới ghép vào khung cột.',
      explodedOffset: { x: 0, y: 58, z: 0 },
      faceRadialExplode: 112,
      gridPos: { x: 300, y: 0, z: 30 },
      focusRadius: 185
    },
    {
      id: 'step-10',
      code: 'B10',
      stepNumber: 10,
      title: 'Bước 10: Mái bằng, mái hiên lật & ống thông gió',
      shortTitle: 'Mái bằng & hiên lật',
      group: 'roof',
      elevation: '151 → 223 mm',
      stickSummary: '18 que + 4 tấm mái bằng + ống Ø5',
      summary: 'Mái bằng trên tầng module (chừa ô thông tầng phòng khách), kết hợp 4 mái hiên lật che nắng mưa phía trên cửa mở (nghiêng 15–20° nhờ thanh chống 45 mm) và ống thông gió Ø5 mm vươn cao 70 mm ở lõi giữa.',
      items: [
        { code: '10.1', name: 'Mái bằng trên module', spec: 'Tấm 140 × 140 × 1 mm (đặt lên đòn tay)', qty: '0 que', material: 'Tre ép hoặc bìa cứng 1 mm' },
        { code: '10.2', name: 'Mái hiên: thanh dọc', spec: '8 × 96 mm (4 bộ)', qty: '3 que', material: 'Que tre Ø3 mm' },
        { code: '10.3', name: 'Mái hiên: thanh ngang + nan', spec: '76 × 48 mm (bước 6 mm)', qty: '13 que', material: 'Que tre Ø3 mm' },
        { code: '10.4', name: 'Thanh chống mái hiên', spec: '8 × 45 mm (nghiêng 15–20°)', qty: '2 que', material: 'Que tre Ø3 mm' },
        { code: '10.5', name: 'Ống thông gió trung tâm', spec: '1 × 90 mm (nhô 70 mm trên mái bằng)', qty: '1 ống', material: 'Ống hút Ø5 mm' }
      ],
      tip: 'Thanh chống mái hiên nghiêng khoảng 15–20° để tạo góc hắt mưa đẹp mắt và đúng tỷ lệ như ảnh thật.',
      explodedOffset: { x: 0, y: 178, z: 0 },
      awningRadialExplode: 48,
      gridPos: { x: -560, y: 0, z: 410 },
      focusRadius: 185
    },
    {
      id: 'step-11',
      code: 'B11',
      stepNumber: 11,
      title: 'Bước 11: Khung mái chóp & vành đỉnh',
      shortTitle: 'Khung chóp & vành đỉnh',
      group: 'roof',
      elevation: '153 → 225 mm',
      stickSummary: '38 que (16+8+6+6+1+1)',
      summary: '4 khung mái chóp tứ giác đặt trên 4 module (đáy 156 × 156 mm đưa ra 12 mm, đỉnh cao 213 mm), nối với cụm 4 cột đỡ vành đỉnh trung tâm 64 × 64 mm ở cao độ 225 mm.',
      items: [
        { code: '11.1', name: 'Viền mép chóp (đáy 156 × 156)', spec: '16 × 156 mm, vát 45° hai đầu', qty: '16 que', material: 'Que tre Ø3 mm' },
        { code: '11.2', name: 'Kèo góc (chóp 60 mm)', spec: '16 × 126 mm, đầu trên ≈ 29°', qty: '8 que', material: 'Que tre Ø3 mm' },
        { code: '11.3', name: 'Kèo giữa cạnh', spec: '16 × 98 mm, đầu trên ≈ 38°', qty: '6 que', material: 'Que tre Ø3 mm' },
        { code: '11.4', name: 'Xà gồ vòng giữa dốc', spec: '16 × 78 mm, cắt góc 45°', qty: '6 que', material: 'Que tre Ø3 mm' },
        { code: '11.5', name: 'Cột đỡ vành đỉnh trung tâm', spec: '4 × 72 mm (trên cụm 4 cột giữa)', qty: '1 que', material: 'Que tre Ø3 mm' },
        { code: '11.6', name: 'Vành đỉnh trung tâm', spec: '4 × 64 mm (khung vuông 64 × 64)', qty: '1 que', material: 'Que tre Ø3 mm' }
      ],
      tip: 'Lắp 4 chóp riêng trên mặt bàn cho đều góc rồi mới ghép lên mái bằng và liên kết với vành đỉnh.',
      explodedOffset: { x: 0, y: 245, z: 0 },
      gridPos: { x: -180, y: 0, z: 410 },
      focusRadius: 175
    },
    {
      id: 'step-12',
      code: 'B12',
      stepNumber: 12,
      title: 'Bước 12: Tấm lợp mái chóp',
      shortTitle: 'Lợp mái chóp',
      group: 'roof',
      elevation: '153 → 213 mm',
      stickSummary: 'Giấy kraft / vải mộc 0,5–1 mm',
      summary: 'Mỗi mái chóp chỉ lợp 2 mặt tam giác hướng ra ngoài (tổng 8 mặt ngoài), cố ý chừa trống toàn bộ các mặt tam giác quay vào lòng nhà để lấy sáng tự nhiên và thông gió đối lưu dưới tán sao.',
      items: [
        { code: '12.1', name: 'Tấm lợp mặt ngoài chóp', spec: '8 mảng tam giác hướng ra ngoài', qty: '–', material: 'Giấy kraft, vải mộc hoặc tre ép 0,5–1 mm' },
        { code: '12.2', name: 'Ô tam giác lấy sáng hướng trong', spec: '8 ô mở đối diện vành đỉnh', qty: 'Mở trống', material: 'Thông gió & lấy sáng gián tiếp' }
      ],
      tip: 'Chừa đúng các ô tam giác quay vào vành đỉnh là đặc trưng thông gió nhiệt đới của thiết kế gốc.',
      explodedOffset: { x: 0, y: 318, z: 0 },
      gridPos: { x: 180, y: 0, z: 410 },
      focusRadius: 170
    },
    {
      id: 'step-13',
      code: 'B13',
      stepNumber: 13,
      title: 'Bước 13: Tán mái hình sao & dây giằng',
      shortTitle: 'Tán sao & dây giằng',
      group: 'roof',
      elevation: '213 → 235 mm',
      stickSummary: '5 que 30 cm + 2 que 40 cm',
      summary: 'Tán che nắng hình sao 4 cánh rộng 360 mm đặt trên vành đỉnh. 4 mũi sao nhọn vươn thẳng về 4 khe mái (±X, ±Z) và được ghìm xuống góc mái bằng 4 sợi dây giằng chỉ cước xám.',
      items: [
        { code: '13.1', name: 'Hai xương chéo chính (360 mm)', spec: '2 × 360 mm (gác lên vành đỉnh)', qty: '2 que 40 cm', material: 'Que 40 cm hoặc nối 2 que 30 cm' },
        { code: '13.2', name: 'Cạnh sao (mũi → đỉnh lõm)', spec: '8 × 142 mm (đỉnh lõm cách tâm 65 mm)', qty: '4 que', material: 'Que tre Ø3 mm' },
        { code: '13.3', name: 'Chống phụ từ đỉnh chóp lên tán', spec: '4 × 15 mm', qty: '1 que', material: 'Que tre Ø3 mm' },
        { code: '13.4', name: 'Dây giằng mũi sao', spec: '4 × ≈ 100 mm', qty: '–', material: 'Chỉ cước xám căng từ mũi sao xuống góc mái' },
        { code: '13.5', name: 'Mặt tán hình sao', spec: '1 tấm rộng 360 mm', qty: '–', material: 'Vải mộc hoặc giấy kraft căng trên khung' }
      ],
      tip: 'Căng 4 dây giằng đều tay để giữ độ phẳng và độ dốc thoát nước cho tán sao 4 cánh.',
      explodedOffset: { x: 0, y: 392, z: 0 },
      gridPos: { x: 560, y: 0, z: 410 },
      focusRadius: 195
    },
    {
      id: 'step-14',
      code: 'MR',
      stepNumber: 14,
      title: 'Mở rộng: Module cho gia đình 8 người',
      shortTitle: 'Mở rộng 8 người',
      group: 'extension',
      elevation: '0 → 235 mm (ghép cạnh +X)',
      stickSummary: '≈ 90 que (≈ 105 que tính hao hụt)',
      summary: 'Ghép nối thêm 1 dải module đôi 132 × 264 mm vào cạnh +X (gồm móng, 8 phao thùng phi, sàn, 6 cột, khung đỉnh, tường hiên, 2 mái chóp và kéo dài tán sao), nâng tổng mặt bằng lên 396 × 264 mm.',
      items: [
        { code: '5.1', name: 'Đà nền, cột trốn, dầm sàn', spec: '4×264 + 10×24 + 5×160 mm', qty: '≈ 9 que', material: 'Que tre Ø3 mm' },
        { code: '5.2', name: 'Dầm phụ, giằng chéo & 8 phao', spec: '7×264 + 16×30 mm + 8 phao Ø23×35', qty: '≈ 9 que', material: 'Que tre Ø3 mm + phao' },
        { code: '5.3', name: 'Cột (6 cột), khung đỉnh & đòn tay', spec: '6×112 + 6×132 + 13×140 mm', qty: '≈ 13 que', material: 'Que tre Ø3 mm' },
        { code: '5.4', name: 'Tường, hiên, 2 mái chóp & nối tán sao', spec: 'Lấy theo tỷ lệ bước 9, 11, 12, 13', qty: '≈ 60 que', material: 'Que tre Ø3 mm + giấy kraft' }
      ],
      tip: 'Bật/tắt tùy chọn "Mở rộng 8 người" trong menu Tùy chọn để so sánh trực tiếp quy mô 6 người và 8 người.',
      explodedOffset: { x: 118, y: 40, z: 0 },
      gridPos: { x: 0, y: 0, z: 780 },
      focusRadius: 190,
      optional: true
    }
  ];

  const BOM_SUMMARY = {
    groups: [
      { name: 'Móng và nền (bước 1–4)', sticks: '27 que' },
      { name: 'Sàn và cột (bước 6)', sticks: '21 que' },
      { name: 'Khung đỉnh (bước 7)', sticks: '22 que' },
      { name: 'Tường, cửa, sàn hiên (bước 9)', sticks: '98 que' },
      { name: 'Mái hiên (bước 10)', sticks: '18 que' },
      { name: 'Khung chóp và vành đỉnh (bước 11)', sticks: '38 que' },
      { name: 'Tán sao (bước 13)', sticks: '5 que 30 cm + 2 que 40 cm' }
    ],
    totalBase: '≈ 230 que Ø3 × 30 cm (khi sàn & mái bằng dùng tấm)',
    totalWithWaste: '≈ 265 que 30 cm + 2–3 que 40 cm (cộng 15% hao hụt)',
    totalAllSticks: '≈ 365 que (nếu lát mặt sàn hoàn toàn bằng que)',
    extensionNote: '+ ≈ 90 que (≈ 105 que cả hao hụt) cho module mở rộng 8 người',
    supplies: [
      '3 bịch que tre Ø3 × 30 cm (100 que/bịch) và vài que dài 40 cm',
      'Tre ép / gỗ balsa 1–1,5 mm khổ A4: khoảng 3 tấm',
      'Giấy kraft hoặc vải mộc (lợp mái chóp & tán sao)',
      '16 thùng phi mô hình Ø23 × 35 mm sơn xanh dương (hoặc lõi giấy/xốp)',
      'Chỉ cước xám, ống hút Ø5 mm (ống thông gió), formex trắng (WC/bếp)',
      'Sơn xám đậm (cọc neo), keo sữa, keo 502, tấm đế 350 × 350 mm'
    ]
  };

  ns.SPECS = {
    GROUPS,
    PARTS,
    BOM_SUMMARY,
    getPartById: function (id) {
      return PARTS.find(function (p) { return p.id === id; }) || null;
    }
  };
})(window.BambooHouse);
