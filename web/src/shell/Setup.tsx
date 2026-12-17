// The blank state: the terminal runs, but there is no desk behind it (no server, or no `invest` to run).
// It says what is missing and the three ways forward. Read-only like everything else.
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { DeskStatus } from '@/data/api'
import { cn } from '@/lib/utils'
import { useLang } from '@/lib/i18n'

export const CONTACT_URL = 'https://github.com/minhlucvan'

/** The prompt that asks Claude Code to build a desk the terminal can read (docs/INSTALL.md has the long form). */
export const BUILD_PROMPT = `Read docs/DATA_CONTRACT.md and docs/schema/ in the vn-desk-terminal repo.
Build me a desk the terminal can read: a Python CLI named \`invest\` in a new folder,
where \`invest --json <command>\` prints JSON in the shape the schema gives for that source.
Start with the core sources (book, rank, deals, risk gauge, calendar), fed by public data
for my market, and a paper portfolio only: no broker connection, no order path.
Add tests with synthetic data. Then tell me the DESK_ROOT to start the terminal with.`

export const BUILD_PROMPT_VI = `Đọc docs/DATA_CONTRACT.md và docs/schema/ trong repo vn-desk-terminal.
Hãy xây cho tôi một desk mà terminal đọc được: một CLI Python tên \`invest\` trong một thư mục mới,
sao cho \`invest --json <command>\` in ra JSON đúng schema của nguồn đó.
Bắt đầu với các nguồn cốt lõi (book, rank, deals, risk gauge, calendar), dùng dữ liệu công khai
của thị trường tôi, và chỉ dùng danh mục giả lập: không kết nối công ty chứng khoán, không có chức năng đặt lệnh.
Viết test bằng dữ liệu giả. Xong thì cho tôi biết DESK_ROOT để khởi động terminal.`

const COPY = {
  en: {
    title: 'No desk connected',
    sub: 'the terminal is running; there is nothing behind it to read yet',
    api: 'API running',
    noApi: 'API not running (server/ on :8765)',
    deskFolder: 'desk folder',
    investAt: 'invest at',
    investCmd: 'invest command',
    intro1: 'Every screen here reads a',
    intro2: 'desk',
    intro3: ': a command,',
    intro4:
      "that prints JSON for each source (the book, the house view, a company's financials, the money map…). The terminal only displays it. Point it at a desk, build your own, or have one built and run for you.",
    c1: '1 · CONNECT A DESK',
    h1: 'You already have one',
    p1a: "Start the server with the desk's folder and its",
    p1b: 'command.',
    again: 'This page checks again every 10 seconds.',
    c2: '2 · BUILD ONE WITH CLAUDE',
    h2: 'Let Claude Code write it',
    p2: 'The data contract and a JSON schema for every source ship with the repo. Open Claude Code in an empty folder and paste:',
    copied: 'Copied',
    copy: 'Copy the prompt',
    steps: 'Step by step: docs/INSTALL.md · the contract: docs/DATA_CONTRACT.md',
    c3: '3 · HAVE ONE RUN FOR YOU',
    h3: 'An investment desk run by Claude',
    p3: "The desk behind the screenshots runs every day on Claude: data, research, decisions on paper, grading and its own improvement, with a human holding the limits. If you'd like one set up for your market or your book, get in touch.",
    contact: 'Contact →',
    see: 'See desk/README.md for how it runs.',
    m1: 'Meanwhile,',
    m2: 'lists every widget, what it shows and the command that feeds it. The terminal is read-only: it has no order path.',
  },
  vi: {
    title: 'Chưa kết nối desk',
    sub: 'terminal đang chạy, nhưng phía sau chưa có dữ liệu để đọc',
    api: 'API đang chạy',
    noApi: 'API chưa chạy (server/ ở cổng :8765)',
    deskFolder: 'thư mục desk',
    investAt: 'invest tại',
    investCmd: 'lệnh invest',
    intro1: 'Mỗi màn hình ở đây đọc dữ liệu từ một',
    intro2: 'desk',
    intro3: ': một lệnh,',
    intro4:
      'in ra JSON cho từng nguồn (danh mục, quan điểm tổng thể, báo cáo tài chính doanh nghiệp, bản đồ dòng tiền…). Terminal chỉ hiển thị. Bạn có thể kết nối một desk có sẵn, tự xây desk của mình, hoặc để chúng tôi dựng và vận hành giúp.',
    c1: '1 · KẾT NỐI DESK',
    h1: 'Bạn đã có sẵn desk',
    p1a: 'Khởi động server, chỉ rõ thư mục của desk và lệnh',
    p1b: 'của nó.',
    again: 'Trang này tự kiểm tra lại sau mỗi 10 giây.',
    c2: '2 · XÂY DESK CÙNG CLAUDE',
    h2: 'Để Claude Code viết giúp',
    p2: 'Repo đã kèm hợp đồng dữ liệu và JSON schema cho mọi nguồn. Mở Claude Code trong một thư mục trống và dán:',
    copied: 'Đã sao chép',
    copy: 'Sao chép câu lệnh',
    steps: 'Từng bước: docs/vi/INSTALL.md · hợp đồng dữ liệu: docs/vi/DATA_CONTRACT.md',
    c3: '3 · ĐỂ CHÚNG TÔI VẬN HÀNH',
    h3: 'Một desk đầu tư do Claude vận hành',
    p3: 'Desk trong các ảnh chụp chạy mỗi ngày bằng Claude: dữ liệu, nghiên cứu, quyết định trên danh mục giả lập, chấm điểm và tự cải tiến, còn con người giữ hạn mức rủi ro. Nếu bạn muốn có một desk như vậy cho thị trường hay danh mục của mình, hãy liên hệ.',
    contact: 'Liên hệ →',
    see: 'Xem desk/README.md để biết desk vận hành thế nào.',
    m1: 'Trong lúc chờ,',
    m2: 'liệt kê mọi widget, nội dung và lệnh cấp dữ liệu cho từng widget. Terminal chỉ đọc: không có chức năng đặt lệnh.',
  },
}

function Chip({ ok, label }: { ok: boolean | undefined; label: string }) {
  return (
    <span className={cn('rounded border px-2 py-0.5 font-mono text-[11px]', ok ? 'border-up/40 text-up' : 'border-down/40 text-down')}>
      {ok ? '●' : '○'} {label}
    </span>
  )
}

function Code({ children }: { children: string }) {
  return <pre className='mt-2 overflow-x-auto whitespace-pre-wrap rounded bg-desk-bg px-3 py-2 font-mono text-[11.5px] leading-5 text-ink-2'>{children}</pre>
}

export function SetupScreen({ status }: { status: DeskStatus | undefined }) {
  const [copied, setCopied] = useState(false)
  const lang = useLang()
  const c = COPY[lang]
  const prompt = lang === 'vi' ? BUILD_PROMPT_VI : BUILD_PROMPT
  const api = status?.api
  return (
    <main className='min-h-0 flex-1 overflow-auto p-6'>
      <div className='mx-auto max-w-[1100px]'>
        <div className='flex items-baseline gap-3'>
          <h1 className='text-[22px] font-bold'>
            VN<span className='text-fn'>D</span> · {c.title}
          </h1>
          <span className='text-[12px] text-ink-3'>{c.sub}</span>
        </div>
        <div className='mt-3 flex flex-wrap gap-2'>
          <Chip ok={api} label={api ? c.api : c.noApi} />
          <Chip ok={status?.desk_found} label={status?.desk_root ? `${c.deskFolder} ${status.desk_root}` : c.deskFolder} />
          <Chip ok={status?.invest_found} label={status?.invest ? `${c.investAt} ${status.invest}` : c.investCmd} />
        </div>

        <p className='mt-5 max-w-[860px] text-[13.5px] leading-6 text-ink-2'>
          {c.intro1} <b className='text-ink'>{c.intro2}</b>
          {c.intro3} <code className='font-mono text-fn'>invest --json …</code>, {c.intro4}
        </p>

        <div className='mt-5 grid grid-cols-3 gap-4'>
          <section className='rounded-md border border-desk-rule bg-desk-panel p-4'>
            <div className='font-mono text-[11px] tracking-wider text-fn'>{c.c1}</div>
            <h2 className='mt-1 text-[15px] font-semibold'>{c.h1}</h2>
            <p className='mt-1 text-[12.5px] text-ink-2'>{c.p1a} <code className='font-mono'>invest</code> {c.p1b}</p>
            {!api && <Code>{'cd server && uv sync\nuv run uvicorn app.main:app --port 8765'}</Code>}
            <Code>{'DESK_ROOT=~/my-desk \\\nINVEST_BIN=~/my-desk/.venv/bin/invest \\\nuv run uvicorn app.main:app --port 8765'}</Code>
            <p className='mt-2 text-[11.5px] text-ink-3'>{c.again}</p>
          </section>

          <section className='rounded-md border border-[#d97757]/60 bg-desk-panel p-4'>
            <div className='font-mono text-[11px] tracking-wider text-[#e8916f]'>{c.c2}</div>
            <h2 className='mt-1 text-[15px] font-semibold'>{c.h2}</h2>
            <p className='mt-1 text-[12.5px] text-ink-2'>
              {c.p2}
            </p>
            <Code>{prompt}</Code>
            <button
              className='mt-2 rounded border border-desk-rule px-2.5 py-1 text-[12px] hover:bg-desk-raised'
              onClick={() => navigator.clipboard?.writeText(prompt).then(() => setCopied(true))}
            >
              {copied ? c.copied : c.copy}
            </button>
            <p className='mt-2 text-[11.5px] text-ink-3'>{c.steps}</p>
          </section>

          <section className='rounded-md border border-[#3b82f6]/60 bg-desk-panel p-4'>
            <div className='font-mono text-[11px] tracking-wider text-[#60a5fa]'>{c.c3}</div>
            <h2 className='mt-1 text-[15px] font-semibold'>{c.h3}</h2>
            <p className='mt-1 text-[12.5px] leading-5 text-ink-2'>
              {c.p3}
            </p>
            <a href={CONTACT_URL} target='_blank' rel='noreferrer' className='mt-3 inline-block rounded bg-[#1d4ed8] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2563eb]'>
              {c.contact}
            </a>
            <p className='mt-2 text-[11.5px] text-ink-3'>{c.see}</p>
          </section>
        </div>

        <p className='mt-5 text-[12px] text-ink-3'>
          {c.m1} <Link to='/$area/$fn' params={{ area: 'RPT', fn: 'WDG' }} className='text-fn hover:underline'>RPT WDG</Link> {c.m2}
        </p>
      </div>
    </main>
  )
}
