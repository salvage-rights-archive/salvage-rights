// One component for each kind of step, whichever edition declares it.
import type { Built } from "../../../rpg/engine/build";
import type { StepDef } from "../../../rpg/engine/module";
import ItemsStep from "./ItemsStep";
import OptionStep from "./OptionStep";
import OptionsStep from "./OptionsStep";
import PointBuyStep from "./PointBuyStep";
import ReviewStep from "./ReviewStep";
import RollStep from "./RollStep";
import type { Edit } from "./common";

export default function StepView({ built, step, edit }: { built: Built; step: StepDef; edit: Edit }) {
  switch (step.kind) {
    case "option":
      return <OptionStep built={built} step={step} edit={edit} />;
    case "options":
      return <OptionsStep built={built} step={step} edit={edit} />;
    case "point-buy":
      return <PointBuyStep built={built} step={step} edit={edit} />;
    case "roll":
      return <RollStep built={built} step={step} edit={edit} />;
    case "items":
      return <ItemsStep built={built} step={step} edit={edit} />;
    case "review":
      return <ReviewStep built={built} step={step} edit={edit} />;
    // The priority table, life modules and written fields come with the editions that use them.
    default:
      return <p>This step cannot be worked in this version of the app. What is saved for it is kept.</p>;
  }
}
