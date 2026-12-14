import DemoPanel from '@/components/DemoPanel'
import Camera from '@/Camera'
import { PageHeader, Section } from '@/components/ui'
export default function Demo(){
 return <>
  <PageHeader eyebrow="Project · Live demo" title="Classify an image on the ZedBoard">
   <p>Upload a CIFAR-10 image or an internet photo, or use the webcam. The local bridge programs the ZedBoard and returns the FPGA’s ten class scores.</p>
  </PageHeader>
  <Camera />
  <details><summary>Explore saved software predictions</summary><Section kicker="Software demo" title="Compare FP32 and uint8">
   <DemoPanel />
  </Section></details>
 </>
}
