// SVG positions have already been converted to physical metres. Starting beside
// the shaft (rather than on it) is fine: only displacement matters.
export const MIN_TABLE_BACKSWING=.085, TABLE_THROUGH=.040;
export function tableStrokeProjection(start,point,heading){
 const x=point[0]-start[0],y=point[1]-start[1],u=Math.cos(heading),v=Math.sin(heading);
 return {back:-(x*u+y*v),cross:x*v-y*u};
}
export function tableStrokeCommand(back,cross,started){
 if(Math.abs(cross)>.065+Math.abs(back)*.35)return {kind:'cancel'};
 if(!started&&back<MIN_TABLE_BACKSWING)return {kind:back<-.10?'cancel':'wait'};
 // Practice strokes can return to the setup without firing. Pass the original
 // point deliberately in the forward direction before registering contact.
 const travel=back< -TABLE_THROUGH?Math.max(-.3,back+TABLE_THROUGH):Math.max(.001,back*.55);
 return {kind:started?'move':'start',travel};
}

// Release mode maps the projected drag directly to the bridge. Returning
// forward disarms the shot; only lifting at the end of the draw commits it.
export function tableReleaseDraw(back,bridge){
 const travel=Math.max(.001,Math.min(bridge,back));
 return {travel,ready:bridge>0&&back>=bridge-.008};
}

// A narrow strip alongside the actual cue steals neither ball taps nor box
// selection elsewhere. The same geometry works in any direction.
export function nearTableCue(tip,point,heading,length,tolerance=.12){
 const {back,cross}=tableStrokeProjection(tip,point,heading);
 return back>=-.015&&back<=length+.025&&Math.abs(cross)<=tolerance;
}
