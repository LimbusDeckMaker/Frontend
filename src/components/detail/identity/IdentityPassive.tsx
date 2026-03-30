import PassiveCard from "./PassiveCard";
import useStore from "@/zustand/store";
import { Passives } from "@/interfaces/identityDetail";

interface Props {
  identityPassives: Passives[];
}

const IdentityPassive = ({ identityPassives }: Props) => {
  const synchronization = useStore((state) => state.synchronizationState.synchronization);

  const filteredPassives: Passives[] = identityPassives.filter(
    (passive) => passive.level === synchronization + 3
  );

  const passivesToRender = filteredPassives.map((passive, index) => (
    <PassiveCard
      key={index}
      type={passive.isMain ? "Passive" : "Support Passive"}
      passive={passive}
    />
  ));

  return <div className="flex flex-col gap-2 px-2">{passivesToRender}</div>;
};

export default IdentityPassive;
