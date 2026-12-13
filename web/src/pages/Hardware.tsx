import Bench from '@/Bench'
import ZedBoard from '@/components/ZedBoard'
import { Empty, Figure, MonoLabel, PageHeader, SafetyLabel, Section, SourceButton } from '@/components/ui'
import { useApi } from '@/lib/api'
import type { Golden } from '@/lib/types'

export const PORT_STEPS: { t: string; d: string; ref?: string }[] = [
  { t: 'DDR', d: 'Zynq processing system DDR connects through the 64-bit AXI HP0 port.' },
  { t: 'Compute', d: 'Four ZTA cores run tiled uint8 convolutions with RISC-V coordination.' },
  { t: 'Validation', d: 'All 100,000 score bytes matched across 10,000 images.' },
  { t: 'Latency', d: '27.85 ms per image on ZTA versus 39.43 ms on Cortex-A9.' },
  { t: 'Webcam', d: 'Double-buffered JTAG delivered 22.67 FPS with a visible preview.' },
]
export const TIMELINE = [
 {p:'Phase I',w:'Oct',d:'Model training, integer conversion and compatibility checks',done:true},
 {p:'Phase II',w:'Dec',d:'Vivado integration and hardware validation',done:true},
 {p:'Phase III',w:'Dec',d:'Vitis CPU baseline, layer timings and live webcam classification',done:true},
 {p:'Phase IV',w:'Next',d:'Direct power measurements at the board input',done:false},
]
export default function Hardware() {
  const { data: G } = useApi<Golden>('/api/golden')
  return (
    <>
      <PageHeader eyebrow="Hardware · Zynq-7020" title="ZTA and Cortex-A9 on the same board">
 <p>We timed the same quantized network on both processors and verified the results against an independent reference.</p>
 </PageHeader>
 <Bench />

      <Section kicker="Architecture / Optional Pmod paths shown">
        <Figure caption="ztachip sits in the programmable logic and reaches the PS-side DDR through a 64-bit high-performance AXI port. The live test used the laptop camera and JTAG. The Pmod paths shown are optional.">
          <ZedBoard />
        </Figure>
      </Section>

      <Section kicker="Implementation">
        <ol>
          {PORT_STEPS.map((s, i) => (
            <li key={s.t} className="grid grid-cols-[48px_170px_1fr_auto] items-baseline gap-3 border-b border-line/70 py-3 max-md:grid-cols-[48px_1fr]">
              <span className="mono-label">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-body font-medium text-ink">{s.t}</span>
              <span className="text-secondary text-ink-2 max-md:col-start-2">{s.d}</span>
              <span className="max-md:col-start-2">
                {s.ref?.startsWith('SW') ? <SourceButton ref_={s.ref} /> : s.ref ? <span className="figure-sm text-ink-3">{s.ref}</span> : null}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section kicker="Golden test vectors" detail={G ? `${G.vectors.length} vectors` : undefined}>
        <p className="mb-5 max-w-3xl text-secondary text-ink-2">
          One test image per class as a 24-bit BMP, the format ztachip’s CreateWithBitmap reads, each with the expected raw uint8
          output in the format of ztachip’s own classifier.bin. An on-board test_cifar10() prints the top class, the largest byte
          difference and the inference time for each.
        </p>
        {G ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-5">
            {G.vectors.map((v, k) => (
              <div key={k}>
                <img src={v.image} alt={v.label} className="pixelated aspect-square w-full rounded-md" />
                <div className="mt-2 text-body font-medium capitalize text-ink">{v.label}</div>
                <div className="figure-sm text-ink-3">expect raw {v.ztachip_top5[0][1]}</div>
              </div>
            ))}
          </div>
        ) : <Empty title="Not generated yet">Created by <code className="inline-code">make export</code> after training.</Empty>}
      </Section>

      <Section kicker="Timeline">
        <ol>
          {TIMELINE.map((t) => (
            <li key={t.p} className="grid grid-cols-[110px_90px_1fr_auto] items-baseline gap-3 border-b border-line/70 py-3 max-md:grid-cols-[110px_1fr]">
              <span className="text-body font-medium text-ink">{t.p}</span>
              <MonoLabel>{t.w}</MonoLabel>
              <span className="text-secondary text-ink-2 max-md:col-span-2">{t.d}</span>
              {t.done ? <SafetyLabel tone="safe">Done</SafetyLabel> : <SafetyLabel tone="neutral">Planned</SafetyLabel>}
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}
