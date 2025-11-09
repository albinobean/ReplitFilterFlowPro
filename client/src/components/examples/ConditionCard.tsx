import { useState } from "react";
import ConditionCard, { Condition } from "../ConditionCard";

export default function ConditionCardExample() {
  const [condition, setCondition] = useState<Condition>({
    id: "1",
    type: "from",
    value: ["example@gmail.com"],
  });

  return (
    <ConditionCard
      condition={condition}
      onChange={setCondition}
      onRemove={() => console.log("Remove condition")}
    />
  );
}
