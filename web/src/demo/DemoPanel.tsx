// What the public demo shows in place of a live desk: a one-line banner and, in ASK, the real conversations.
import { useLang } from '@/lib/i18n'

const REPO = 'https://github.com/minhlucvan/vn-desk-terminal'
const DATE = import.meta.env.VITE_DEMO_DATE ?? ''

const TEXT = {
  en: {
    banner: `Public demo · a snapshot of ${DATE} · the desk's paper book, deals and research as they stood · ASK replays recorded chats · read-only, paper only`,
    repo: 'Get it on GitHub',
    askTitle: 'ASK needs a desk behind it',
    askBody:
      'The AI analyst runs on Claude against a live desk, so it is off in this demo. Here are nine real conversations with it, in full:',
    readme: 'README.en.md',
    qs: [
      'What is the desk\'s investing method, and how is it different from a retail investor?',
      'What are the biggest risks to Vietnamese stocks over 6 months? Odds of another 10% fall?',
      'Read MWG\'s Q3 2026 statements like a seasoned equity analyst',
      'Where is the money stuck in the system?',
      'If the Fed cuts 50bp in January, how do Vietnamese stocks react?',
      'VNINDEX is 15% off its high. What happened before, and which episode is this like?',
      'Which links take an oil spike to Vietnamese stocks? Which are real?',
      'Analyse the garment sector',
      'Compare TCB and MBB',
    ],
    anchor: '#ask-the-desk-nine-real-conversations',
  },
  vi: {
    banner: `Bản demo công khai · dữ liệu chụp ngày ${DATE} · danh mục giấy, thương vụ và nghiên cứu của desk tại thời điểm đó · ASK phát lại các cuộc trò chuyện đã ghi · chỉ đọc, giao dịch giấy`,
    repo: 'Xem trên GitHub',
    askTitle: 'ASK cần một desk phía sau',
    askBody: 'Trợ lý phân tích chạy trên Claude với một desk đang hoạt động, nên tắt trong bản demo. Đây là chín cuộc trò chuyện thật, đầy đủ:',
    readme: 'README.md',
    qs: [
      'Phương pháp đầu tư của desk là gì, khác nhà đầu tư cá nhân ở đâu?',
      'Rủi ro lớn nhất với cổ phiếu Việt Nam trong 6 tháng tới? Xác suất giảm thêm 10%?',
      'Đọc BCTC quý 3/2026 của MWG như một chuyên viên phân tích dày dạn',
      'Dòng tiền đang tắc ở đâu trong hệ thống?',
      'Nếu Fed giảm 50 điểm cơ bản vào tháng 1, cổ phiếu Việt Nam phản ứng thế nào?',
      'VNINDEX đã giảm 15% từ đỉnh. Trước đây đã xảy ra gì, lần này giống giai đoạn nào?',
      'Giá dầu tăng vọt truyền tới cổ phiếu Việt Nam qua những mắt xích nào? Mắt xích nào có thật?',
      'Phân tích ngành dệt may',
      'So sánh TCB và MBB',
    ],
    anchor: '#hỏi-desk-chín-cuộc-trò-chuyện-thật',
  },
}

export function DemoBanner() {
  const T = TEXT[useLang() === 'vi' ? 'vi' : 'en']
  return (
    <div className='flex flex-none items-center gap-3 border-b border-desk-rule bg-[#f5a62314] px-3 py-1 text-[11.5px] text-ink-2'>
      <span className='font-mono font-bold text-fn'>DEMO</span>
      <span className='truncate'>{T.banner}</span>
      <a href={REPO} target='_blank' rel='noreferrer' className='ml-auto flex-none text-fn hover:underline'>
        {T.repo} ↗
      </a>
    </div>
  )
}

export function DemoAsk() {
  const T = TEXT[useLang() === 'vi' ? 'vi' : 'en']
  const href = `${REPO}/blob/main/${T.readme}${T.anchor}`
  return (
    <div className='min-h-0 flex-1 overflow-auto p-8'>
      <div className='mx-auto max-w-[760px]'>
        <h2 className='text-[18px] font-bold'>{T.askTitle}</h2>
        <p className='mt-2 text-[13px] leading-relaxed text-ink-2'>{T.askBody}</p>
        <ul className='mt-4 space-y-2'>
          {T.qs.map((q) => (
            <li key={q}>
              <a href={href} target='_blank' rel='noreferrer' className='block rounded-md border border-desk-rule px-3 py-2 text-[13px] hover:border-fn'>
                <span className='text-fn'>›</span> {q}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
