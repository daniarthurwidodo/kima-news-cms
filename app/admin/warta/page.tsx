import { ResourceListScreen } from "@/features/resources/screens/ResourceListScreen";
import { RESOURCE_TYPE } from "@/features/resources/models/resource";

export default function WartaPage() {
  return <ResourceListScreen type={RESOURCE_TYPE.WARTA} />;
}
