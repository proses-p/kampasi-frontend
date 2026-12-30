import { ServiceModulePage } from '../../../components/shared/ServiceModulePage'
import { assistanceApi } from '../../../services/endpoints/assistanceApi'

export function AssistancePage() {
  return <ServiceModulePage kind="assistance" api={assistanceApi} />
}
