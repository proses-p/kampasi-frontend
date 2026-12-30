import { ServiceRequestDetail } from '../../../components/shared/ServiceRequestDetail'
import { assistanceApi } from '../../../services/endpoints/assistanceApi'

export function AssistanceRequestDetailPage() {
  return <ServiceRequestDetail kind="assistance" api={assistanceApi} />
}
