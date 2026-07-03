import PassiveCard from "./PassiveCard";
import { useSyncStore } from "@/zustand/useSyncStore";
import { IdentityPassiveInfo } from "@/interfaces/identityDetail";

interface Props {
  identityPassives: IdentityPassiveInfo[];
  keywords: string[];
}

const IdentityPassive = ({ identityPassives, keywords }: Props) => {
  const synchronization = useSyncStore((state) => state.synchronization);

  const filteredPassives: IdentityPassiveInfo[] = identityPassives.filter(
    (passive) => passive.level === synchronization + 3
  );

  const passivesToRender = filteredPassives.map((passive, index) => (
    <PassiveCard
      key={index}
      type={passive.isMain ? "Passive" : "Support Passive"}
      passive={passive}
      keywords={keywords}
    />
  ));

  return <div className="flex flex-col gap-2 px-2">{passivesToRender}</div>;
};

export default IdentityPassive;
