import { ServiceRequestDetail } from '../../../components/shared/ServiceRequestDetail'
import { studioApi } from '../../../services/endpoints/studioApi'

export function StudioRequestDetailPage() {
  return <ServiceRequestDetail kind="studio" api={studioApi} />
}
