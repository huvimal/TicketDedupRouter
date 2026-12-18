export type Lang = 'vi' | 'en'
const vi = {
  switch: 'English', switchTo: 'en' as Lang, n: (x: number) => x.toLocaleString('vi'), p: (x: number) => x.toLocaleString('vi', { style: 'percent', maximumFractionDigits: 0 }), s: (x: number) => x.toLocaleString('vi', { maximumFractionDigits: 1 }),
  title: 'Phiếu này đi đâu?', type: 'Gõ thử yêu cầu của một khách hàng', first: 'Tai nghe mua tuần trước giờ sạc không vào', person: 'Một người', human: 'Chưa đủ chắc, để một người xem',
  learned: (n: string, k: string, s: string) => `Đã học từ ${n} phiếu với ${k} nhãn trong ${s} giây, ngay trên máy bạn.`, learning: (p: string) => `Đang học: ${p}`, near: 'Vì giống các phiếu cũ này', nothing: 'Không phiếu cũ nào giống.',
  want: 'Tôi muốn đúng ít nhất', wantText: (share: string) => ['Khi đó máy tự chuyển ', share, ' số phiếu, phần còn lại để người xem.'] as [string, string, string], wantNone: 'Máy chưa đạt mức này ở phiếu nào. Hãy thêm ví dụ hoặc hạ mức mong muốn.', wantHint: 'Tính từ bài tự kiểm tra trên những phiếu mà máy chưa được học. Phiếu mới càng khác phiếu cũ thì tỉ lệ đúng càng thấp hơn.',
  mixed: 'Hay nhầm nhất', times: (n: string) => `${n} lần`, noMix: 'Không nhầm cặp nhãn nào trong bài tự kiểm tra.',
  teach: 'Dạy bằng phiếu của bạn', teachHint: 'CSV hoặc JSON có cột nội dung và cột nhãn. Nên có ít nhất 20 phiếu mỗi nhãn.', open: 'Mở tệp phiếu cũ', sample: 'Dùng phiếu mẫu', text: 'Cột nội dung', label: 'Cột nhãn', none: 'Không có',
  batch: 'Chuyển cả một tệp', batchHint: 'Mở tệp phiếu mới. Bạn nhận lại tệp đó kèm nơi chuyển tới, mức chắc chắn và phiếu trùng.', batchOpen: 'Mở tệp phiếu mới', batchDone: (n: string, a: string, t: string) => `${n} phiếu: ${a} máy tự chuyển, ${t} trùng phiếu trước đó.`, save: 'Tải kết quả',
  bad: 'Không học được từ tệp này. Cần ít nhất 20 phiếu và từ 2 đến 300 nhãn.', unread: 'Không đọc được tệp này. Dùng CSV hoặc JSON dưới 30 MB.', private: 'Phiếu không rời khỏi trình duyệt.', code: 'Mã nguồn và kết quả đo',
}
const en: typeof vi = {
  switch: 'Tiếng Việt', switchTo: 'vi', n: (x) => x.toLocaleString('en'), p: (x) => x.toLocaleString('en', { style: 'percent', maximumFractionDigits: 0 }), s: (x) => x.toLocaleString('en', { maximumFractionDigits: 1 }),
  title: 'Where does this ticket go?', type: 'Type what a customer might write (the sample is Vietnamese)', first: 'Tai nghe mua tuần trước giờ sạc không vào', person: 'A person', human: 'Not sure enough, a person should look',
  learned: (n, k, s) => `Learned from ${n} tickets with ${k} labels in ${s} seconds, on your own computer.`, learning: (p) => `Learning: ${p}`, near: 'Because it resembles these past tickets', nothing: 'No past ticket resembles it.',
  want: 'I want it right at least', wantText: (share) => ['It then routes ', share, ' of tickets by itself and leaves the rest to a person.'], wantNone: 'It does not reach this for any ticket yet. Add examples or lower the mark.', wantHint: 'Worked out from a self-test on tickets it had not learned from. The more new tickets differ from old ones, the lower the real share.',
  mixed: 'Most often mixed up', times: (n) => `${n} times`, noMix: 'No labels were mixed up in the self-test.',
  teach: 'Teach it with your tickets', teachHint: 'CSV or JSON with a text column and a label column. Aim for 20 or more tickets a label.', open: 'Open past tickets', sample: 'Use the sample tickets', text: 'Text column', label: 'Label column', none: 'None',
  batch: 'Route a whole file', batchHint: 'Open a file of new tickets. You get it back with a destination, how sure the app is, and duplicates.', batchOpen: 'Open new tickets', batchDone: (n, a, t) => `${n} tickets: ${a} routed by the app, ${t} repeat an earlier one.`, save: 'Download result',
  bad: 'This file cannot be learned from. It needs at least 20 tickets and 2 to 300 labels.', unread: 'This file could not be read. Use CSV or JSON below 30 MB.', private: 'Tickets never leave your browser.', code: 'Source code and measurements',
}
export const texts = { vi, en }
export type T = typeof vi
