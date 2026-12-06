// How a person built in code holds themself at a job: the arms, legs and body of their rig turned for sweeping,
// sitting, reading, waving, hammering and the rest, moving in time. Applied over the standing gait, each frame.
import type { Activity } from "../../../lib/world/townLife.ts";
import type { Rig } from "./people.ts";

/** How far the body and legs drop when sitting, in tiles. */
const SITTING_DROP = 0.24;
/** Legs held out in front when sitting, and arms resting forward (radians; forward is negative about x). */
const LEGS_OUT = -1.45;

/** Where the rig's parts stand when nobody's doing anything, so each frame starts from there. */
export type RestingRig = { bodyHeight: number; legHeight: number };

type Pose = (rig: Rig, time: number) => { drop?: number; lean?: number };

/** Both arms the same way: `forward` radians forward, `sideways` out (positive swings both to the right). */
function bothArms(rig: Rig, forward: number, sideways = 0): void {
  rig.leftArm.rotation.set(forward, 0, sideways);
  rig.rightArm.rotation.set(forward, 0, sideways);
}

const sitting = (rig: Rig) => {
  rig.leftLeg.rotation.x = LEGS_OUT;
  rig.rightLeg.rotation.x = LEGS_OUT;
};

const POSES: Readonly<Record<Activity, Pose>> = {
  stand: () => ({}),
  sweep: (rig, time) => { bothArms(rig, -0.9, Math.sin(time * 2.4) * 0.45); return { lean: 0.12 }; },
  sit: rig => { sitting(rig); bothArms(rig, -0.45); return { drop: SITTING_DROP }; },
  read: (rig, time) => {
    rig.leftArm.rotation.set(-1.1, 0, 0.3);
    rig.rightArm.rotation.set(-1.1, 0, -0.3);
    return { lean: 0.08 + Math.sin(time * 0.8) * 0.03 };
  },
  wave: (rig, time) => { rig.rightArm.rotation.set(0, 0, 2.5 + Math.sin(time * 6) * 0.35); return {}; },
  hammer: (rig, time) => { rig.rightArm.rotation.set(-1.6 + Math.sin(time * 4) * 1, 0, 0); return { lean: 0.1 }; },
  chop: (rig, time) => { bothArms(rig, -1.6 + Math.sin(time * 3) * 1); return { lean: 0.12 }; },
  saw: (rig, time) => { bothArms(rig, -1 + Math.sin(time * 5) * 0.3); return { lean: 0.2 }; },
  fish: (rig, time) => { sitting(rig); bothArms(rig, -0.9 + Math.sin(time * 1.2) * 0.05); return { drop: SITTING_DROP }; },
  tend: (rig, time) => {
    rig.leftArm.rotation.set(-1.1 + Math.sin(time * 3) * 0.25, 0, 0);
    rig.rightArm.rotation.set(-1.1 - Math.sin(time * 3) * 0.25, 0, 0);
    return { lean: 0.45 };
  },
  cheer: (rig, time) => {
    rig.leftArm.rotation.set(0, 0, -2.6 - Math.sin(time * 7) * 0.3);
    rig.rightArm.rotation.set(0, 0, 2.6 + Math.sin(time * 7) * 0.3);
    return {};
  },
};

/** Puts the rig back as it rests: body upright at its height, legs at the hips. */
export function restRig(rig: Rig, resting: RestingRig): void {
  rig.body.rotation.x = 0;
  rig.body.position.y = resting.bodyHeight;
  rig.leftLeg.position.y = resting.legHeight;
  rig.rightLeg.position.y = resting.legHeight;
}

/** Turns the rig for `activity`, `time` seconds into it, from where it rests. */
export function poseFor(rig: Rig, activity: Activity, time: number, resting: RestingRig): void {
  const { drop = 0, lean = 0 } = POSES[activity](rig, time);
  rig.body.rotation.x = lean;
  rig.body.position.y = resting.bodyHeight - drop;
  rig.leftLeg.position.y = resting.legHeight - drop;
  rig.rightLeg.position.y = resting.legHeight - drop;
}
