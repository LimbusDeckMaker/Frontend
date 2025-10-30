import PassiveCard from "./PassiveCard";
import useStore from "@/zustand/store";
import { Passives } from "@/interfaces/identityDetail";

interface Props {
  identityPassives: Passives[];
}

const IdentityPassive = ({ identityPassives }: Props) => {
  const synchroNum = useStore((state) => state.synchronizationState);

  // identityPassives가 undefined이거나 null인 경우 빈 배열로 처리
  const passives = identityPassives || [];
  
  const filteredPassives: Passives[] = passives.filter(
    (passive) => passive.level === synchroNum.synchronization + 3
  );

  const passivesToRender = filteredPassives.map((passive, index) => (
    <PassiveCard
      key={index}
      type={passive.isMain ? "Passive" : "Support Passive"}
      passive={passive}
    />
  ));

  return <div>{passivesToRender}</div>;
};

export default IdentityPassive;
