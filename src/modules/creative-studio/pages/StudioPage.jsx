import { ServiceModulePage } from '../../../components/shared/ServiceModulePage'
import { studioApi } from '../../../services/endpoints/studioApi'

export function StudioPage() {
  return <ServiceModulePage kind="studio" api={studioApi} />
}
