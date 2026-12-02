// Render-only cue travel, SI-derived speed at the contact instant. 0 means tip contacts the ball.
export function strokePlan(power,speed,heldDistance=0){const travel=Math.max(24,Math.min(155,28+power*31)),from=Math.max(0,Math.min(travel,heldDistance));return {travel,from,backMs:from>=travel*.95?0:120+power*24,forwardMs:Math.max(55,Math.min(210,2*travel/Math.max(.3,speed*1000)*1000)),};}
export function strokeDistance(plan,elapsed){if(elapsed<plan.backMs){const t=Math.max(0,elapsed/plan.backMs);return plan.from+(plan.travel-plan.from)*(.5-.5*Math.cos(Math.PI*t));}const t=Math.min(1,Math.max(0,(elapsed-plan.backMs)/plan.forwardMs));return plan.travel*(1-t*t);}
export function chargeDistance(power){return Math.max(0,Math.min(155,28+Math.max(0,power)*31));}
