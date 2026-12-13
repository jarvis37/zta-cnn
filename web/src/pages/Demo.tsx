import DemoPanel from '@/components/DemoPanel'
import Camera from '@/Camera'
import { PageHeader, Section } from '@/components/ui'
export default function Demo(){
 return <>
  <PageHeader eyebrow="Project · Live demo" title="Classify an image on the ZedBoard">
   <p>Connect a local board for live inference or explore the software predictions below.</p>
  </PageHeader>
  <Camera />
  <Section kicker="Software demo" title="Compare FP32 and uint8">
   <DemoPanel />
  </Section>
 </>
}
