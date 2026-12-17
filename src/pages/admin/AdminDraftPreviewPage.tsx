import { useParams } from "react-router-dom"
import PublishedCMSPage from "../../components/PublishedCMSPage"

export default function AdminDraftPreviewPage() {
  const { slug = "" } = useParams()
  return <PublishedCMSPage previewSlug={slug} />
}
